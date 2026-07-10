"use server";

import { auth } from "@/auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { getMyCart } from "./cart.action";
import { GetUserById } from "./user.action";
import { success, z } from "zod";
import { insertOrderSchema } from "@/libs/validators";
import { prisma } from "@/db/db";
import { redirect } from "next/dist/server/api-utils";


const PAGE_SIZE = 10
// create order and create order items
export async function createOrder(formData: FormData) {
  try {
    const session = await auth();
    if (!session) throw new Error("User not authenticated");

    const cart = await getMyCart();
    if (!cart) throw new Error("Cart not found");

    const userId = session.user.id as string;
    if (!userId) throw new Error("User ID not found");
    const user = await GetUserById(userId);

    if (!cart.items || cart.items.length === 0)
      return { success: false, message: "Cart is empty", redirectTo: "/cart" };
    if (!user.address)
      return {
        success: false,
        message: "Please add your shipping address",
        redirectTo: "/profile",
      };

    // create order object
    const orderObject = insertOrderSchema.safeParse({
      userId: user.id,
      shippingAddress: user.address,
      itemsPrice: cart.itemsPrice,
      shippingPrice: cart.shippingPrice,
      taxPrice: cart.taxPrice,
      totalPrice: cart.totalPrice,
    });

    // create a transaction to create order and order items in database
    const insertedOrderId = await prisma.$transaction(async (prisma) => {
      if (!orderObject.success) {
        const errors = z.flattenError(orderObject.error).fieldErrors;
        return { errors };
      }
      const order = await prisma.order.create({
        data: orderObject.data,
      });

      // create order items
      for (const item of cart.items) {
        await prisma.orderItem.create({
          data: {
            ...item,
            price: item.price,
            orderId: order.id,
          },
        });
      }
      // clear cart
      await prisma.cart.update({
        where: { id: cart.id },
        data: {
          items: [],
          itemsPrice: 0,
          shippingPrice: 0,
          taxPrice: 0,
          totalPrice: 0,
        },
      });
      return order.id;
    });

    if (!insertedOrderId) throw new Error("Failed to create order");
    return {success: true, message: "Order created successfully", redirectTo: `/order/${insertedOrderId}`};
  } catch (error) {
    // ✅ always rethrow redirect errors — next-auth needs them
    if (isRedirectError(error)) throw error;

    console.error("createOrder error:", error);
    return {
      success: false,
      message: "Something went wrong. Please try again.",
    };
  }
}

// get users order
export async function getMyOrders({limit=PAGE_SIZE, page}: {
  limit?: number,
  page: number
}) {
  const session = await auth();
  if (!session) throw new Error("User not authorized");

  const data = await prisma.order.findMany({
    where: {userId: session?.user?.id!},
    orderBy: {createdAt: "desc"},
    take: limit,
    skip: (page -1) * limit
  });
  
  const dataCount = await prisma.order.count({
    where: {userId: session?.user?.id}
  });
  return  {
    data, totalPages: Math.ceil(dataCount/ limit)
  }
}