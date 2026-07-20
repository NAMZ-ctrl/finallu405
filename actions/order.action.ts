"use server";

import { getCheckoutData } from "@/libs/checkout";
import { z } from "zod";
import { insertOrderSchema, ShippingAddress } from "@/libs/validators";
import { prisma } from "@/db/db";
import { requireAdmin } from "@/libs/auth-guard";
import { Prisma } from "@/prisma/app/generated/prisma/client";
import { revalidatePath } from "next/cache";
import { sendPurchaseReceipt, sendNewOrderNotification } from "@/emails/index";


const PAGE_SIZE = 10;

export async function createOrder(
  shippingAddress: ShippingAddress,
  buyNowParams?: {
    source?: string;
    productId?: string;
    qty?: string;
    size?: string;
    color?: string;
  },
  shippingPrice?: number, // ← add this
) {
  try {
    const checkoutData = await getCheckoutData({
      ...(buyNowParams ?? {}),
      shippingPrice: shippingPrice !== undefined ? String(shippingPrice) : undefined,
    });

    if (!checkoutData)
      return { success: false, message: "Could not load order data" };

    if (!checkoutData.items || checkoutData.items.length === 0)
      return {
        success: false,
        message: "No items to order",
        redirectTo: "/cart",
      };

    const orderObject = insertOrderSchema.safeParse({
      shippingAddress,
      itemsPrice: checkoutData.itemsPrice,
      shippingPrice: checkoutData.shippingPrice,
      taxPrice: checkoutData.taxPrice,
      totalPrice: checkoutData.totalPrice,
      paymentMethod: "Paystack",
    });

    if (!orderObject.success) {
      const errors = z.flattenError(orderObject.error).fieldErrors;
      console.error("createOrder validation errors:", errors);
      return { success: false, message: "Invalid order data" };
    }

    const insertedOrderId = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          ...orderObject.data,
          guestEmail: shippingAddress.email,
          shippingAddress:
            orderObject.data.shippingAddress as unknown as Prisma.InputJsonValue,
        },
      });

      for (const item of checkoutData.items) {
        await tx.orderItem.create({
          data: {
            orderId: order.id,
            productId: item.productId,
            name: item.name,
            qty: item.qty,
            image: item.image,
            price: item.price,
            size: item.size,
            color: item.color ?? null,
          },
        });
      }

      return order.id;
    });

    if (!insertedOrderId) throw new Error("Failed to create order");

    const order = await prisma.order.findUnique({
      where: { id: insertedOrderId },
    });

    return {
      success: true,
      message: "Order created successfully",
      orderId: insertedOrderId,
      accessToken: order?.accessToken,
      redirectTo: `/order/${insertedOrderId}?token=${order?.accessToken}`,
    };
  } catch (error) {
    console.error("createOrder error:", error);
    return {
      success: false,
      message: "Something went wrong. Please try again.",
    };
  }
}

export async function getOrderByAccessToken(orderId: string, token: string) {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { orderItems: true },
  });

  if (!order || order.accessToken !== token) return null;
  return order;
}

export async function getOrderById(orderId: string) {
  await requireAdmin();

  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { orderItems: true },
  });

  return order ?? null;
}

export async function verifyAndMarkOrderPaid(
  orderId: string,
  reference: string,
) {
  try {
    const res = await fetch(
      `https://api.paystack.co/transaction/verify/${reference}`,
      {
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        },
      },
    );

    const data = await res.json();

    if (!data.status || data.data.status !== "success") {
      return { success: false, message: "Payment verification failed" };
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: { orderItems: true },
    });
    if (!order) return { success: false, message: "Order not found" };

    if (order.isPaid) {
      return { success: true, message: "Order already marked as paid" };
    }

    // log any discrepancy for your records but never reject a payment
    // Paystack already confirmed — the money has moved, rejecting here
    // means the customer paid but their order never gets fulfilled
    const expectedAmountInKobo = Math.round(Number(order.totalPrice) * 100);
    if (data.data.amount !== expectedAmountInKobo) {
      console.warn(
        `[AMOUNT DISCREPANCY] orderId: ${orderId} | ` +
        `expected: ${expectedAmountInKobo} kobo | ` +
        `received: ${data.data.amount} kobo | ` +
        `reference: ${reference} | ` +
        `diff: ${data.data.amount - expectedAmountInKobo} kobo. ` +
        `Marking paid anyway — Paystack confirmed the transaction.`
      );
    }

    const orderItems = order.orderItems;

    await prisma.$transaction(async (tx) => {
      // double-check inside transaction to guard against race conditions
      const freshOrder = await tx.order.findUnique({ where: { id: orderId } });
      if (!freshOrder || freshOrder.isPaid) return;

      // decrement stock for each item
      for (const item of orderItems) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          select: { slug: true },
        });

        if (!product) {
          throw new Error(
            `Insufficient stock for ${item.name} (product not found)`,
          );
        }

        const variant = await tx.variant.findFirst({
          where: {
            product_id: product.slug,
            size: item.size,
            color: item.color ?? null,
          },
        });

        if (!variant || variant.quantity < item.qty) {
          throw new Error(
            `Insufficient stock for ${item.name} (size ${item.size}${
              item.color ? `, ${item.color}` : ""
            })`,
          );
        }

        await tx.variant.update({
          where: { id: variant.id },
          data: { quantity: { decrement: item.qty } },
        });
      }

      // mark order as paid
      await tx.order.update({
        where: { id: orderId },
        data: {
          isPaid: true,
          paidAt: new Date(),
          paymentResult: {
            reference: data.data.reference,
            status: data.data.status,
            channel: data.data.channel,
            amount: data.data.amount,
          },
        },
      });

      // clear cart — works for both cart and buy-now flows
      // buy-now users may not have a cart at all, so this is a no-op for them
      const { cookies } = await import("next/headers");
      const sessionCartId = (await cookies()).get("sessionCartId")?.value;
      if (sessionCartId) {
        const cart = await tx.cart.findFirst({ where: { sessionCartId } });
        if (cart) {
          await tx.cart.update({
            where: { id: cart.id },
            data: {
              items: [],
              itemsPrice: 0,
              shippingPrice: 0,
              taxPrice: 0,
              totalPrice: 0,
            },
          });
        }
      }
    });

    // send receipt to customer — awaited since it's their only link back to the order
    await sendPurchaseReceipt({ orderId });

    // admin notification is fire-and-forget — a failure here shouldn't
    // affect the customer's checkout response
    sendNewOrderNotification({ orderId }).catch((err) =>
      console.error("Failed to send new order notification:", err),
    );

    return { success: true };
  } catch (error) {
    console.error("verifyAndMarkOrderPaid error:", error);

    if (
      error instanceof Error &&
      error.message.startsWith("Insufficient stock")
    ) {
      console.error(
        `[PAID BUT OUT OF STOCK] orderId: ${orderId} | ` +
        `reference: ${reference} | reason: ${error.message}`,
      );
      return {
        success: false,
        message:
          "Payment received, but an item just sold out. Our team will contact you about a refund.",
      };
    }

    return { success: false, message: "Something went wrong" };
  }
}
export async function getOrderSummary() {
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startOfYesterday = new Date(startOfToday);
  startOfYesterday.setDate(startOfYesterday.getDate() - 1);
  const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);

  const [
    todayOrders,
    yesterdayOrders,
    thisMonthOrders,
    lastMonthOrders,
    allTimeSales,
    totalOrdersCount,
    pendingCount,
    processingCount,
    deliveredCount,
  ] = await Promise.all([
    prisma.order.aggregate({ _sum: { totalPrice: true }, where: { isPaid: true, createdAt: { gte: startOfToday } } }),
    prisma.order.aggregate({ _sum: { totalPrice: true }, where: { isPaid: true, createdAt: { gte: startOfYesterday, lt: startOfToday } } }),
    prisma.order.aggregate({ _sum: { totalPrice: true }, where: { isPaid: true, createdAt: { gte: startOfThisMonth } } }),
    prisma.order.aggregate({ _sum: { totalPrice: true }, where: { isPaid: true, createdAt: { gte: startOfLastMonth, lt: startOfThisMonth } } }),
    prisma.order.aggregate({ _sum: { totalPrice: true }, where: { isPaid: true } }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { status: "PROCESSING" } }),
    prisma.order.count({ where: { status: "DELIVERED" } }),
  ]);

  const weeklySalesRaw = await prisma.$queryRaw<Array<{ day: string; totalSales: Prisma.Decimal }>>`
    SELECT to_char("createdAt", 'Mon DD') as "day", sum("totalPrice") as "totalSales"
    FROM "Order"
    WHERE "isPaid" = true AND "createdAt" >= NOW() - INTERVAL '7 days'
    GROUP BY to_char("createdAt", 'Mon DD'), date_trunc('day', "createdAt")
    ORDER BY date_trunc('day', "createdAt") ASC`;

  const monthlySalesRaw = await prisma.$queryRaw<Array<{ month: string; totalSales: Prisma.Decimal }>>`
    SELECT to_char("createdAt", 'MM/YY') as "month", sum("totalPrice") as "totalSales"
    FROM "Order"
    WHERE "isPaid" = true AND "createdAt" >= NOW() - INTERVAL '12 months'
    GROUP BY to_char("createdAt", 'MM/YY'), date_trunc('month', "createdAt")
    ORDER BY date_trunc('month', "createdAt") ASC`;

  const bestSellingRaw = await prisma.$queryRaw<Array<{ name: string; totalQty: bigint }>>`
    SELECT oi."name" as "name", sum(oi."qty") as "totalQty"
    FROM "OrderItem" oi
    JOIN "Order" o ON o."id" = oi."orderId"
    WHERE o."isPaid" = true
    GROUP BY oi."name"
    ORDER BY sum(oi."qty") DESC
    LIMIT 4`;

  const recentOrdersRaw = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { orderItems: { select: { id: true } } },
  });

  const recentOrders = recentOrdersRaw.map((order) => ({
    id: order.id,
    customerEmail: order.guestEmail,
    totalPrice: Number(order.totalPrice),
    isPaid: order.isPaid,
    status: order.status,
    itemCount: order.orderItems.length,
    createdAt: order.createdAt,
  }));

  return {
    todayOrders: Number(todayOrders._sum.totalPrice ?? 0),
    yesterdayOrders: Number(yesterdayOrders._sum.totalPrice ?? 0),
    thisMonthOrders: Number(thisMonthOrders._sum.totalPrice ?? 0),
    lastMonthOrders: Number(lastMonthOrders._sum.totalPrice ?? 0),
    allTimeSales: Number(allTimeSales._sum.totalPrice ?? 0),
    totalOrdersCount,
    pendingCount,
    processingCount,
    deliveredCount,
    weeklySales: weeklySalesRaw.map((r) => ({ label: r.day, total: Number(r.totalSales) })),
    monthlySales: monthlySalesRaw.map((r) => ({ label: r.month, total: Number(r.totalSales) })),
    bestSelling: bestSellingRaw.map((r) => ({ name: r.name, qty: Number(r.totalQty) })),
    recentOrders,
  };
}

export async function getAllOrders({
  limit = PAGE_SIZE,
  page,
  status,
}: {
  limit?: number;
  page: number;
  status?: "PENDING" | "PROCESSING" | "DELIVERED" | "CANCELLED";
}) {
  const where = status ? { status } : undefined;

  const [data, dataCount] = await Promise.all([
    prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: (page - 1) * limit,
      include: { orderItems: { select: { id: true } } },
    }),
    prisma.order.count({ where }),
  ]);

  const orders = data.map((order) => ({
    id: order.id,
    customerEmail: order.guestEmail,
    totalPrice: Number(order.totalPrice),
    isPaid: order.isPaid,
    status: order.status,
    itemCount: order.orderItems.length,
    createdAt: order.createdAt,
  }));

  return {
    data: orders,
    totalPages: Math.ceil(dataCount / limit),
  };
}

export async function deleteOrder(id: string) {
  try {
    await prisma.order.delete({ where: { id } });
    revalidatePath("/admin/orders");
    return { success: true, message: "Order deleted Successfully" };
  } catch (error) {
    console.error("deleteOrder error:", error);
    return { success: false, message: "failed to delete order" };
  }
}

export async function updateOrderStatus(
  orderId: string,
  status: "PENDING" | "PROCESSING" | "DELIVERED" | "CANCELLED",
) {
  try {
    await prisma.order.update({
      where: { id: orderId },
      data: {
        status,
        isDelivered: status === "DELIVERED",
        deliveredAt: status === "DELIVERED" ? new Date() : null,
      },
    });
    revalidatePath("/admin/orders");
    revalidatePath("/admin/overview");
    return { success: true, message: "Order status updated" };
  } catch (error) {
    console.error("updateOrderStatus error:", error);
    return { success: false, message: "Failed to update order status" };
  }
}