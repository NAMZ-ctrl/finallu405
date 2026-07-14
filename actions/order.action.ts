"use server";

import { auth } from "@/auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { getCheckoutData } from "@/libs/checkout";
import { GetUserById } from "./user.action";
import { z } from "zod";
import { insertOrderSchema } from "@/libs/validators";
import { prisma } from "@/db/db";

const PAGE_SIZE = 10;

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
      return { success: false, message: "No items to order", redirectTo: "/cart" };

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

    const order = await prisma.order.findUnique({ where: { id: orderId } });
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

    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: orderId },
        data: {
          isPaid: true,
          paidAt: new Date(),
          paymentResult: {
            reference: data.data.reference,
            status: data.data.status,
            channel: data.data.channel,
          },
        },
      });

      // clear cart after payment confirmed — only for cart flow, not buy-now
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

    return { success: true };
  } catch (error) {
    console.error("verifyAndMarkOrderPaid error:", error);
    return { success: false, message: "Something went wrong" };
  }
}