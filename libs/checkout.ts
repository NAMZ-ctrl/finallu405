"use server";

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
  shippingPrice?: string;
}
         
const DEFAULT_SHIPPING_PLACEHOLDER = 10000;

// mirrors calcPrice in cart.action.ts exactly so buy-now totals match cart totals
const calcPrice = (itemsPrice: number, shippingPrice: number) => {
  const calculatedTax = round2(0.04 * itemsPrice);
  const taxPrice = calculatedTax < 300 ? calculatedTax : round2(300);
  const totalPrice = round2(itemsPrice + shippingPrice + taxPrice);
  return { taxPrice, totalPrice };
};

export async function getCheckoutData(params: CheckoutParams) {
  if (params.source === "buynow" && params.productId) {
    const qty = Number(params.qty ?? 1);

    const product = await prisma.product.findUnique({
      where: { id: params.productId },
    });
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

    // use the shipping price the user actually saw on screen — passed from
    // ShippingAddressForm via FormData so there's no recalculation drift
    const shippingPrice = params.shippingPrice
      ? round2(Number(params.shippingPrice))
      : DEFAULT_SHIPPING_PLACEHOLDER;

    const { taxPrice, totalPrice } = calcPrice(itemsPrice, shippingPrice);

    return {
      items: [item],
      itemsPrice: Number(itemsPrice.toFixed(2)),
      shippingPrice: Number(shippingPrice.toFixed(2)),
      taxPrice: Number(taxPrice.toFixed(2)),
      totalPrice: Number(totalPrice.toFixed(2)),
    };
  }

  // cart flow — totals already calculated and stored on the cart row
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