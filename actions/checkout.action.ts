// libs/checkout.ts
"use server";
import { prisma } from "@/db/db";
import { getMyCart } from "@/actions/cart.action";
import { calcShipping } from "@/libs/shipping";
import { round2 } from "@/libs/helper";
import { Cart } from "@/libs/validators";

interface CheckoutParams {
  source?: string;
  productId?: string;
  qty?: string;
  size?: string;
  color?: string;
}

export async function getCheckoutData(userId: string, params: CheckoutParams) {
  if (params.source === "buynow" && params.productId) {
    const qty = Number(params.qty ?? 1);
    const product = await prisma.product.findUnique({ where: { id: params.productId } });
    if (!product) return null;

    // stock now lives on Variant — look up by slug + size + color
    const variant = params.size
      ? await prisma.variant.findFirst({
          where: {
            product_id: product.slug,
            size: params.size,
            color: params.color ?? null, // null for SIZE_ONLY products
          },
        })
      : null;

    if (params.size && (!variant || variant.quantity < qty)) return null;

    const item: Cart = {
      productId: product.id,
      name: product.name,
      slug: product.slug,
      qty,
      size: params.size ?? "",
      color: params.color ?? "",
      image: product.images[0],
      price: product.price,
    };

    const itemsPrice = round2(product.price * qty);

    const user = await prisma.user.findUnique({ where: { id: userId } });
    const address = user?.address as { state?: string; city?: string } | null;
    const shippingPrice = address?.state
      ? await calcShipping(address.state, address.city)
      : 10000;

    const totalPrice = round2(itemsPrice + shippingPrice);

    return {
      items: [item],
      itemsPrice,
      shippingPrice,
      taxPrice: 0,
      totalPrice,
    };
  }

  // default: cart flow
  const cart = await getMyCart();
  if (!cart) return null;

  return {
    items: cart.items,
    itemsPrice: cart.itemsPrice,
    shippingPrice: cart.shippingPrice,
    taxPrice: cart.taxPrice,
    totalPrice: cart.totalPrice,
  };
}

export async function getLiveShippingPrice(state: string, city?: string) {
  if (!state) return 10000;
  return await calcShipping(state, city);
}