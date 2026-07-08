"use server";

import { auth } from "@/auth";
import { redirect } from "next/navigation";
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
      const firstError = errors.size?.[0] ?? errors.color?.[0] ?? "please select size and color";

      return { success: false, errors: firstError};
    }

    // re-verify against DB — never trust price/stock from client params
    const product = await prisma.product.findUnique({ where: { id: productID } });
    const getSize = await prisma.size.findFirst({where: {name: size, product_id: product?.slug}})
    console.log("get size", getSize);
    if (!product) return { success: false, errors: "Product not found" };
    if (!getSize) return { success: false, errors: "Selected size not available" };

    const qty = Number(item.data.qty ?? 1);
    if (getSize?.quantity < qty) {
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