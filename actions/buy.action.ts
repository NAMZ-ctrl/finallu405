"use server";

import { auth } from "@/auth";
import { instantBuySchema } from "@/libs/validators";
import { prisma } from "@/db/db";
import { z } from "zod";
import { revalidatePath } from "next/cache";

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
    const session = await auth();
    const userID = session?.user?.id;
    if (!userID) throw new Error("User not authenticated");

    const userProductData = Object.fromEntries(formData);

    const item = instantBuySchema.safeParse({
      ...userProductData,
      userID,
      productID,
      name,
      slug,
      image,
      price,
      size,
      color,
    });

    if (!item.success) {
      const errors = z.flattenError(item.error).fieldErrors;
      const firstError =
        errors.size?.[0] ?? errors.color?.[0] ?? "please select size and color";
      return { success: false, errors: firstError };
    }

    // re-verify against DB — never trust price/stock from client params
    const product = await prisma.product.findUnique({ where: { id: productID } });
    if (!product) return { success: false, errors: "Product not found" };

    // stock now lives on Variant — look up by slug + size + color
    const variant = await prisma.variant.findFirst({
      where: {
        product_id: product.slug,
        size,
        color: color || null, // null for SIZE_ONLY products
      },
    });

    if (!variant) return { success: false, errors: "Selected size not available" };

    const qty = Number(item.data.qty ?? 1);
    if (variant.quantity < qty) {
      return { success: false, errors: "Not enough stock available" };
    }

    revalidatePath(`/products/${slug}`);

    const params = new URLSearchParams({
      source: "buynow",
      productId: productID,
      qty: String(qty),
      size,
      color,
    });

    return { success: true, redirectTo: `/checkout?${params.toString()}` };
  } catch (err) {
    console.error("error in buy now action", err);
    return { success: false, errors: "Something went wrong. Please try again." };
  }
}