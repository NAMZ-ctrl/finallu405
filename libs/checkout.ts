// libs/checkout.ts

import { prisma } from "@/db/db";
import { getMyCart } from "@/actions/cart.action";
import { round2, normalizeColor } from "@/libs/helper";
import { Cart } from "@/libs/validators";

interface CheckoutParams {
  source?: string;
  productId?: string;
  qty?: string;
  size?: string;
  color?: string;
}

const DEFAULT_SHIPPING_PLACEHOLDER = 10000; // interstate default, refined once the guest picks a state

export async function getCheckoutData(params: CheckoutParams) {
  if (params.source === "buynow" && params.productId) {
    const qty = Number(params.qty ?? 1);
    const product = await prisma.product.findUnique({ where: { id: params.productId } });
    if (!product) return null;

    const normalizedColor = normalizeColor(params.color);

    const variant = params.size
      ? await prisma.variant.findFirst({
          where: {
            product_id: product.slug,
            size: params.size,
            color: normalizedColor,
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
      color: normalizedColor,
      image: product.images[0],
      price: product.price,
    };

    const itemsPrice = round2(product.price * qty);
    // no persisted address to look up anymore — shipping starts as a
    // placeholder and gets recalculated live once the guest picks a state
    // in ShippingAddressForm (see getLiveShippingPrice / CheckoutClient)
    const shippingPrice = DEFAULT_SHIPPING_PLACEHOLDER;
    const totalPrice = round2(itemsPrice + shippingPrice);

    return {
      items: [item],
      itemsPrice,
      shippingPrice,
      taxPrice: 0,
      totalPrice,
    };
  }

  // default: cart flow — sessionCartId-based, no auth needed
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