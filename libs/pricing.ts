import { DiscountCode, DiscountType } from "@/prisma/app/generated/prisma/client";

export interface OrderTotals {
  itemsPrice: number;
  shippingPrice: number;
  discountAmount: number;
  taxPrice: number;
  totalPrice: number;
}

export type DiscountValidationError =
  | "CODE_NOT_FOUND"
  | "CODE_INACTIVE"
  | "CODE_EXPIRED"
  | "MIN_ORDER_NOT_REACHED"
  | "USAGE_LIMIT_REACHED";

export const DISCOUNT_ERROR_MESSAGES: Record<DiscountValidationError, string> = {
  CODE_NOT_FOUND: "This code does not exist",
  CODE_INACTIVE: "This code is no longer active",
  CODE_EXPIRED: "This code has expired",
  MIN_ORDER_NOT_REACHED: "Your order doesn't meet the minimum for this code",
  USAGE_LIMIT_REACHED: "This code has reached its usage limit",
};

/**
 * Pure validation — takes a DiscountCode row (or null) + the current
 * subtotal, returns either an error or nothing. No DB calls here; the
 * caller is responsible for fetching the row first.
 */
export function validateDiscountCode(
  discount: DiscountCode | null,
  itemsPrice: number,
): DiscountValidationError | null {
  if (!discount || discount.isDeleted) return "CODE_NOT_FOUND";
  if (!discount.isActive) return "CODE_INACTIVE";
  if (discount.expiresAt && discount.expiresAt < new Date()) return "CODE_EXPIRED";
  if (discount.maxUses !== null && discount.usedCount >= discount.maxUses) {
    return "USAGE_LIMIT_REACHED";
  }
  if (discount.minOrderValue !== null && itemsPrice < discount.minOrderValue) {
    return "MIN_ORDER_NOT_REACHED";
  }
  return null;
}

/**
 * Computes the discount amount for a given (already-validated) code
 * against a subtotal. Never returns more than the subtotal itself.
 */
export function calculateDiscount(
  discount: Pick<DiscountCode, "type" | "value">,
  itemsPrice: number,
): number {
  switch (discount.type) {
    case "PERCENTAGE": {
      const raw = itemsPrice * (discount.value / 100);
      return Math.min(raw, itemsPrice);
    }
    case "FIXED_AMOUNT": {
      return Math.min(discount.value, itemsPrice);
    }
    case "FREE_SHIPPING":
      return 0; // shipping is zeroed separately, not subtracted from itemsPrice
    default:
      return 0;
  }
}

/**
 * Single source of truth for final order math. Every call site
 * (checkout preview, createOrder, admin views) should route through
 * this rather than reimplementing the arithmetic.
 */
export function calculateOrderTotals(params: {
  itemsPrice: number;
  shippingPrice: number;
  taxPrice: number;
  discount?: Pick<DiscountCode, "type" | "value"> | null;
}): OrderTotals {
  const { itemsPrice, taxPrice } = params;
  let { shippingPrice } = params;
  let discountAmount = 0;

  if (params.discount) {
    if (params.discount.type === "FREE_SHIPPING") {
      discountAmount = 0;
      shippingPrice = 0;
    } else {
      discountAmount = calculateDiscount(params.discount, itemsPrice);
    }
  }

  const totalPrice = Math.max(
    itemsPrice - discountAmount + shippingPrice + taxPrice,
    0,
  );

  return {
    itemsPrice,
    shippingPrice,
    discountAmount,
    taxPrice,
    totalPrice,
  };
}