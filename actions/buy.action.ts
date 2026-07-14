"use server";

import { auth } from "@/auth";
import { instantBuySchema } from "@/libs/validators";
import { prisma } from "@/db/db";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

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
  const session = await auth();
  const userID = session?.user?.id;

  // build the buy-now checkout URL up front — this is where we want
  // the user to land, whether they're already signed in or not
  const userProductDataPreAuth = Object.fromEntries(formData);
  const qtyPreAuth = String(userProductDataPreAuth.qty ?? 1);

  const checkoutParams = new URLSearchParams({
    source: "buynow",
    productId: productID,
    qty: qtyPreAuth,
    size,
    color,
  });
  const checkoutUrl = `/checkout?${checkoutParams.toString()}`;

  if (!userID) {
    redirect(`/sign-in?callbackUrl=${encodeURIComponent(checkoutUrl)}`);
  }

  try {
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

    const product = await prisma.product.findUnique({ where: { id: productID } });
    if (!product) return { success: false, errors: "Product not found" };

    const variant = await prisma.variant.findFirst({
      where: {
        product_id: product.slug,
        size,
        color: color || null,
      },
    });

    if (!variant) return { success: false, errors: "Selected size not available" };

    const qty = Number(item.data.qty ?? 1);
    if (variant.quantity < qty) {
      return { success: false, errors: "Not enough stock available" };
    }

    revalidatePath(`/products/${slug}`);

    return { success: true, redirectTo: checkoutUrl };
  } catch (err) {
    console.error("error in buy now action", err);
    return { success: false, errors: "Something went wrong. Please try again." };
  }
}