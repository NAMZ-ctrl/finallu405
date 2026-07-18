"use server";

import { auth } from "@/auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { getCheckoutData } from "@/libs/checkout";
import { GetUserById } from "./user.action";
import { success, z } from "zod";
import { insertOrderSchema } from "@/libs/validators";
import { prisma } from "@/db/db";
import { Prisma } from "@/prisma/app/generated/prisma/client";
import { revalidatePath } from "next/cache";
import { sendPurchaseReceipt } from "@/emails";

const PAGE_SIZE = 10;
type SalesDataType = {
  month: string;
  totalSales: number;
}[];

export async function createOrder(formData: FormData) {
  try {
    const session = await auth();
    if (!session) throw new Error("User not authenticated");

    const userId = session.user.id as string;
    if (!userId) throw new Error("User ID not found");

    const user = await GetUserById(userId);
    if (!user.address)
      return {
        success: false,
        message: "Please add your shipping address",
        redirectTo: "/shipping-address",
      };

    // read buy-now params from the hidden form fields if present
    const source = formData.get("source") as string | null;
    const productId = formData.get("productId") as string | null;
    const qty = formData.get("qty") as string | null;
    const size = formData.get("size") as string | null;
    const color = formData.get("color") as string | null;

    // getCheckoutData handles both flows:
    // - buy-now: builds a single-item order from the URL params
    // - cart:    reads the user's existing cart
    const checkoutData = await getCheckoutData(userId, {
      source: source ?? undefined,
      productId: productId ?? undefined,
      qty: qty ?? undefined,
      size: size ?? undefined,
      color: color ?? undefined,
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
      userId: user.id,
      shippingAddress: user.address,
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
        data: orderObject.data,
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

    return {
      success: true,
      message: "Order created successfully",
      orderId: insertedOrderId,
      redirectTo: `/order/${insertedOrderId}`,
    };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("createOrder error:", error);
    return {
      success: false,
      message: "Something went wrong. Please try again.",
    };
  }
}

export async function getMyOrders({
  limit = PAGE_SIZE,
  page,
}: {
  limit?: number;
  page: number;
}) {
  const session = await auth();
  if (!session) throw new Error("User not authorized");

  const data = await prisma.order.findMany({
    where: { userId: session?.user?.id! },
    orderBy: { createdAt: "desc" },
    take: limit,
    skip: (page - 1) * limit,
  });

  const dataCount = await prisma.order.count({
    where: { userId: session?.user?.id },
  });
  return {
    data,
    totalPages: Math.ceil(dataCount / limit),
  };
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

    const expectedAmountInKobo = Math.round(Number(order.totalPrice) * 100);
    if (data.data.amount !== expectedAmountInKobo) {
      return { success: false, message: "Amount mismatch" };
    }

    const session = await auth();
    const userId = session?.user?.id;

    const orderItems = order.orderItems;

    await prisma.$transaction(async (tx) => {
      const freshOrder = await tx.order.findUnique({ where: { id: orderId } });
      if (!freshOrder || freshOrder.isPaid) return;

      for (const item of orderItems) {
        // OrderItem only stores productId (uuid) — look up the product
        // to get its slug, since Variant.product_id is keyed by slug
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
            `Insufficient stock for ${item.name} (size ${item.size}${item.color ? `, ${item.color}` : ""})`,
          );
        }

        await tx.variant.update({
          where: { id: variant.id },
          data: { quantity: { decrement: item.qty } },
        });
      }

      await tx.order.update({
        where: { id: orderId },
        data: {
          isPaid: true,
          paidAt: new Date(),
          status: "PROCESSING",
          paymentResult: {
            reference: data.data.reference,
            status: data.data.status,
            channel: data.data.channel,
          },
        },
      });

      if (userId) {
        const cart = await tx.cart.findFirst({ where: { userId } });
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
    await sendPurchaseReceipt({orderId})
    return { success: true };
  } catch (error) {
    console.error("verifyAndMarkOrderPaid error:", error);

    if (
      error instanceof Error &&
      error.message.startsWith("Insufficient stock")
    ) {
      console.error(
        `PAID BUT OUT OF STOCK — orderId: ${orderId}, reference: ${reference}, reason: ${error.message}`,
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
  const startOfToday = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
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
    prisma.order.aggregate({
      _sum: { totalPrice: true },
      where: { isPaid: true, createdAt: { gte: startOfToday } },
    }),
    prisma.order.aggregate({
      _sum: { totalPrice: true },
      where: {
        isPaid: true,
        createdAt: { gte: startOfYesterday, lt: startOfToday },
      },
    }),
    prisma.order.aggregate({
      _sum: { totalPrice: true },
      where: { isPaid: true, createdAt: { gte: startOfThisMonth } },
    }),
    prisma.order.aggregate({
      _sum: { totalPrice: true },
      where: {
        isPaid: true,
        createdAt: { gte: startOfLastMonth, lt: startOfThisMonth },
      },
    }),
    prisma.order.aggregate({
      _sum: { totalPrice: true },
      where: { isPaid: true },
    }),
    prisma.order.count(),
    prisma.order.count({ where: { status: "PENDING" } }),
    prisma.order.count({ where: { status: "PROCESSING" } }),
    prisma.order.count({ where: { status: "DELIVERED" } }),
  ]);

  // weekly sales — last 7 days, grouped by day
  const weeklySalesRaw = await prisma.$queryRaw<
    Array<{ day: string; totalSales: Prisma.Decimal }>
  >`SELECT to_char("createdAt", 'Mon DD') as "day", sum("totalPrice") as "totalSales"
    FROM "Order"
    WHERE "isPaid" = true AND "createdAt" >= NOW() - INTERVAL '7 days'
    GROUP BY to_char("createdAt", 'Mon DD'), date_trunc('day', "createdAt")
    ORDER BY date_trunc('day', "createdAt") ASC`;

  // monthly sales — last 12 months, grouped by month
  const monthlySalesRaw = await prisma.$queryRaw<
    Array<{ month: string; totalSales: Prisma.Decimal }>
  >`SELECT to_char("createdAt", 'MM/YY') as "month", sum("totalPrice") as "totalSales"
    FROM "Order"
    WHERE "isPaid" = true AND "createdAt" >= NOW() - INTERVAL '12 months'
    GROUP BY to_char("createdAt", 'MM/YY'), date_trunc('month', "createdAt")
    ORDER BY date_trunc('month', "createdAt") ASC`;

  // best selling products — top 4 by qty sold, only from paid orders
  const bestSellingRaw = await prisma.$queryRaw<
    Array<{ name: string; totalQty: bigint }>
  >`SELECT oi."name" as "name", sum(oi."qty") as "totalQty"
    FROM "OrderItem" oi
    JOIN "Order" o ON o."id" = oi."orderId"
    WHERE o."isPaid" = true
    GROUP BY oi."name"
    ORDER BY sum(oi."qty") DESC
    LIMIT 4`;

  const recentOrdersRaw = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    include: {
      user: { select: { name: true, email: true } },
      orderItems: { select: { id: true } },
    },
  });

  const recentOrders = recentOrdersRaw.map((order) => ({
    id: order.id,
    customerName: order.user.name,
    customerEmail: order.user.email,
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
    weeklySales: weeklySalesRaw.map((r) => ({
      label: r.day,
      total: Number(r.totalSales),
    })),
    monthlySales: monthlySalesRaw.map((r) => ({
      label: r.month,
      total: Number(r.totalSales),
    })),
    bestSelling: bestSellingRaw.map((r) => ({
      name: r.name,
      qty: Number(r.totalQty),
    })),
    recentOrders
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
      include: {
        user: { select: { name: true, email: true } },
        orderItems: { select: { id: true } }, // just for count, avoids pulling full item data
      },
    }),
    prisma.order.count({ where }),
  ]);

  const orders = data.map((order) => ({
    id: order.id,
    customerName: order.user.name,
    customerEmail: order.user.email,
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

// to delete order
export async function deleteOrder(id: string) {
  try {
    await prisma.order.delete({
      where: { id },
    });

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