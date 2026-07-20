"use server";

import { cookies } from "next/headers";
import { randomUUID } from "crypto";
import { z } from "zod";
import {
  Cart,
  CartError,
  cartSchema,
  InsertCartError,
  insertCartSchema,
} from "@/libs/validators";
import { prisma } from "@/db/db";
import { round2, normalizeColor } from "@/libs/helper";
import { revalidatePath } from "next/cache";

interface PrevState {
  errors?: CartError | InsertCartError;
  message?: string;
  success?: boolean;
  availableQty?: number;
}

const calcPrice = (items: Cart[]) => {
  const itemsPrice = round2(
    items.reduce((acc, item) => acc + Number(item.price) * Number(item.qty), 0),
  );
  const shippingPrice = round2(itemsPrice > 100 ? 0 : 100);
  const calculatedPrice = round2(0.01 * itemsPrice);
  const taxPrice = calculatedPrice < 300 ? calculatedPrice : round2(300);
  const totalPrice = round2(itemsPrice + shippingPrice + taxPrice);

  return {
    itemsPrice: Number(itemsPrice.toFixed(2)),
    shippingPrice: Number(shippingPrice.toFixed(2)),
    taxPrice: Number(taxPrice.toFixed(2)),
    totalPrice: Number(totalPrice.toFixed(2)),
  };
};

async function getOrCreateCartSessionId(): Promise<string> {
  const cookieStore = await cookies();
  const existing = cookieStore.get("sessionCartId")?.value;
  if (existing) return existing;

  const newId = randomUUID();
  cookieStore.set("sessionCartId", newId, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return newId;
}

export async function addToCart(
  productId: string,
  name: string,
  slug: string,
  image: string,
  price: number,
  size: string,
  color: string,
  prevState: PrevState,
  formData: FormData,
): Promise<PrevState> {
  try {
    const sessionCartId = await getOrCreateCartSessionId();
    const cart = await getMyCart();

    const userProductData = Object.fromEntries(formData);
    const item = cartSchema.safeParse({
      ...userProductData,
      productId,
      name,
      slug,
      image,
      price,
      size,
      color: normalizeColor(color),
    });

    if (!item.success) {
      const errors = z.flattenError(item.error).fieldErrors;
      const firstError =
        errors.size?.[0] ??
        errors.color?.[0] ??
        "Please select a size and color";
      return { errors, message: firstError, success: false };
    }

    const product = await prisma.product.findFirst({
      where: { id: item.data.productId },
    });
    if (!product) throw new Error("Product not found");

    const variant = await prisma.variant.findFirst({
      where: {
        product_id: item.data.slug,
        size: item.data.size,
        color: normalizeColor(item.data.color),
      },
    });
    if (!variant) throw new Error("Variant not found");

    if (!cart) {
      if (variant.quantity < 1) {
        return {
          success: false,
          message: "This item is currently out of stock",
          availableQty: 0,
        };
      }
      if (variant.quantity < item.data.qty) {
        return {
          success: false,
          message: `Only ${variant.quantity} left in stock — quantity adjusted`,
          availableQty: variant.quantity,
        };
      }

      const newCart = insertCartSchema.safeParse({
        items: [item.data],
        sessionCartId,
        ...calcPrice([item.data]),
      });
      if (!newCart.success) {
        const errors = z.flattenError(newCart.error).fieldErrors;
        console.log(errors);
        return { errors };
      }

      await prisma.cart.create({ data: newCart.data! });
      revalidatePath(`products/${product.slug}`);
      return { success: true, message: `${product.name} added to cart` };
    } else {
      const existItem = (cart.items as Cart[]).find(
        (x) =>
          x.productId === item.data.productId &&
          x.size === item.data.size &&
          normalizeColor(x.color) === normalizeColor(item.data.color),
      );

      if (existItem) {
        const requestedTotal = existItem.qty + item.data.qty;
        if (variant.quantity < requestedTotal) {
          const remaining = Math.max(variant.quantity - existItem.qty, 0);
          return {
            success: false,
            message:
              remaining > 0
                ? `Only ${remaining} more available — quantity adjusted`
                : `You already have the max available (${existItem.qty}) in your cart`,
            availableQty: remaining,
          };
        }
        existItem.qty = requestedTotal;
      } else {
        if (variant.quantity < 1) {
          return {
            success: false,
            message: "This item is currently out of stock",
            availableQty: 0,
          };
        }
        if (variant.quantity < item.data.qty) {
          return {
            success: false,
            message: `Only ${variant.quantity} left in stock — quantity adjusted`,
            availableQty: variant.quantity,
          };
        }
        cart.items.push(item.data);
      }

      await prisma.cart.update({
        where: { id: cart.id },
        data: {
          items: cart.items,
          ...calcPrice(cart.items),
        },
      });

      revalidatePath(`products/${product.slug}`);
      return {
        success: true,
        message: `${product.name} ${existItem ? "updated in" : "added to"} cart`,
      };
    }
  } catch (error) {
    console.log(error);
    return { success: false, message: "not added to cart" };
  }
}

export async function increaseQty(
  productId: string,
  size: string,
  color: string,
): Promise<PrevState> {
  try {
    const cart = await getMyCart();
    if (!cart) throw new Error("Cart not found");

    const normalizedColor = normalizeColor(color);

    const existItem = (cart.items as Cart[]).find(
      (x) => x.productId === productId && x.size === size && normalizeColor(x.color) === normalizedColor,
    );
    if (!existItem) throw new Error("Item not found in cart");

    const variant = await prisma.variant.findFirst({
      where: {
        product_id: existItem.slug,
        size,
        color: normalizedColor,
      },
    });

    if (!variant || variant.quantity < existItem.qty + 1) {
      throw new Error("Not enough stock");
    }

    (cart.items as Cart[]).find(
      (x) => x.productId === productId && x.size === size && normalizeColor(x.color) === normalizedColor,
    )!.qty = Number(existItem.qty) + 1;

    await prisma.cart.update({
      where: { id: cart.id },
      data: {
        items: cart.items,
        ...calcPrice(cart.items),
      },
    });

    revalidatePath("/cart");
    return { success: true, message: "Quantity updated" };
  } catch (error) {
    console.log(error);
    return { success: false, message: "Could not update quantity" };
  }
}

export async function getMyCart() {
  const sessionCartId = (await cookies()).get("sessionCartId")?.value;
  if (!sessionCartId) return undefined;

  const cart = await prisma.cart.findFirst({ where: { sessionCartId } });
  if (!cart) return undefined;

  return {
    ...cart,
    items: cart.items as Cart[],
    itemsPrice: Number(cart.itemsPrice),
    totalPrice: Number(cart.totalPrice),
    shippingPrice: Number(cart.shippingPrice),
    taxPrice: Number(cart.taxPrice),
  };
}

export async function removeItemFromCart(
  productId: string,
  color: string,
  size: string,
) {
  try {
    const product = await prisma.product.findFirst({ where: { id: productId } });
    if (!product) throw new Error("product not found");

    const cart = await getMyCart();
    if (!cart) throw new Error("Cart not found");

    const normalizedColor = normalizeColor(color);

    const exist = (cart.items as Cart[]).find(
      (x) => x.productId === productId && normalizeColor(x.color) === normalizedColor && x.size === size,
    );
    if (!exist) throw new Error("Item not found");

    if (Number(exist.qty) === 1) {
      cart.items = (cart.items as Cart[]).filter(
        (x) => x.productId !== productId || normalizeColor(x.color) !== normalizedColor || x.size !== size,
      );
    } else {
      (cart.items as Cart[]).find(
        (x) => x.productId === productId && normalizeColor(x.color) === normalizedColor && x.size === size,
      )!.qty = Number(exist.qty) - 1;
    }

    await prisma.cart.update({
      where: { id: cart.id },
      data: { items: cart.items, ...calcPrice(cart.items) },
    });

    revalidatePath(`/products/${product.slug}`);
    return { success: true, message: `${product.name} was removed from cart` };
  } catch {
    return { success: false, message: "issue" };
  }
}