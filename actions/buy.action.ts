"use server";

import { instantBuySchema } from "@/libs/validators";
import { prisma } from "@/db/db";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { normalizeColor } from "@/libs/helper";

export async function buyNow(
  productID: string,
  name: string,
  slug: string,
  image: string,
  price: number,
  size: string,
  color: string,
  prevState: any,
  formData: FormData,
): Promise<any> {
  try {
    const userProductData = Object.fromEntries(formData);
    const normalizedColor = normalizeColor(color);

    const item = instantBuySchema.safeParse({
      ...userProductData,
      productID,
      name,
      slug,
      image,
      price,
      size,
      color: normalizedColor,
    });

    if (!item.success) {
      const errors = z.flattenError(item.error).fieldErrors;
      const firstError =
        errors.size?.[0] ?? errors.color?.[0] ?? "please select size and color";
      return { success: false, errors: firstError };
    }

    const product = await prisma.product.findUnique({ where: { id: productID } });
    if (!product) return { success: false, errors: "Product not found" };

    const variant = await prisma.variant.findFirst({
      where: {
        product_id: product.slug,
        size,
        color: normalizedColor,
      },
    });

    if (!variant) return { success: false, errors: "Selected size not available" };

    const qty = Number(item.data.qty ?? 1);

    if (variant.quantity < 1) {
      return {
        success: false,
        errors: "This item is currently out of stock",
        availableQty: 0,
      };
    }

    if (variant.quantity < qty) {
      return {
        success: false,
        errors: `Only ${variant.quantity} left in stock — quantity adjusted`,
        availableQty: variant.quantity,
      };
    }

    revalidatePath(`/products/${slug}`);

    const checkoutParams = new URLSearchParams({
      source: "buynow",
      productId: productID,
      qty: String(qty),
      size,
      ...(normalizedColor ? { color: normalizedColor } : {}),
    });

    return { success: true, redirectTo: `/checkout?${checkoutParams.toString()}` };
  } catch (err) {
    console.error("error in buy now action", err);
    return { success: false, errors: "Something went wrong. Please try again." };
  }
}