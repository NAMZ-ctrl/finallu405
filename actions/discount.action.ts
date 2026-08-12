"use server";

import { prisma } from "@/db/db";
import { auth } from "@/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import {
  validateDiscountCode,
  calculateOrderTotals,
  DISCOUNT_ERROR_MESSAGES,
} from "@/libs/pricing";

const discountSchema = z.object({
  code: z.string().min(3).max(30).transform((v) => v.trim().toUpperCase()),
  type: z.enum(["PERCENTAGE", "FIXED_AMOUNT", "FREE_SHIPPING"]),
  value: z.coerce.number().min(0),
  minOrderValue: z.coerce.number().min(0).optional().nullable(),
  expiresAt: z.string().optional().nullable(),
  maxUses: z.coerce.number().int().min(1).optional().nullable(),
});

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    throw new Error("Not authorized");
  }
}

// ── Admin CRUD ──────────────────────────────────────────

export async function createDiscountCode(input: z.infer<typeof discountSchema>) {
  try {
    await requireAdmin();
    const parsed = discountSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid input" };
    }

    const existing = await prisma.discountCode.findUnique({ where: { code: parsed.data.code } });

    if (existing && !existing.isDeleted) {
      return { success: false, message: "A code with this name already exists" };
    }

    if (existing && existing.isDeleted) {
      // a code with this name was previously soft-deleted — reactivate and
      // overwrite it rather than inserting a new row, since `code` is a hard
      // unique constraint at the DB level regardless of isDeleted
      await prisma.discountCode.update({
        where: { id: existing.id },
        data: {
          type: parsed.data.type,
          value: parsed.data.value,
          minOrderValue: parsed.data.minOrderValue ?? null,
          expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
          maxUses: parsed.data.maxUses ?? null,
          usedCount: 0, // fresh start for the reactivated code
          isActive: true,
          isDeleted: false,
        },
      });

      revalidatePath("/admin/discounts");
      return { success: true, message: "Discount code created" };
    }

    await prisma.discountCode.create({
      data: {
        code: parsed.data.code,
        type: parsed.data.type,
        value: parsed.data.value,
        minOrderValue: parsed.data.minOrderValue ?? null,
        expiresAt: parsed.data.expiresAt ? new Date(parsed.data.expiresAt) : null,
        maxUses: parsed.data.maxUses ?? null,
      },
    });

    revalidatePath("/admin/discounts");
    return { success: true, message: "Discount code created" };
  } catch (error) {
    console.error("createDiscountCode error:", error);
    return { success: false, message: "Something went wrong" };
  }
}

export async function updateDiscountCode(id: string, input: Partial<z.infer<typeof discountSchema>>) {
  try {
    await requireAdmin();

    await prisma.discountCode.update({
      where: { id },
      data: {
        ...(input.code ? { code: input.code.trim().toUpperCase() } : {}),
        ...(input.type ? { type: input.type } : {}),
        ...(input.value !== undefined ? { value: input.value } : {}),
        ...(input.minOrderValue !== undefined ? { minOrderValue: input.minOrderValue } : {}),
        ...(input.expiresAt !== undefined
          ? { expiresAt: input.expiresAt ? new Date(input.expiresAt) : null }
          : {}),
        ...(input.maxUses !== undefined ? { maxUses: input.maxUses } : {}),
      },
    });

    revalidatePath("/admin/discounts");
    return { success: true, message: "Discount code updated" };
  } catch (error) {
    console.error("updateDiscountCode error:", error);
    return { success: false, message: "Something went wrong" };
  }
}

export async function toggleDiscountCodeActive(id: string, isActive: boolean) {
  try {
    await requireAdmin();
    await prisma.discountCode.update({ where: { id }, data: { isActive } });
    revalidatePath("/admin/discounts");
    return { success: true, message: isActive ? "Code enabled" : "Code disabled" };
  } catch (error) {
    console.error("toggleDiscountCodeActive error:", error);
    return { success: false, message: "Something went wrong" };
  }
}

export async function deleteDiscountCode(id: string) {
  try {
    await requireAdmin();

    const usageCount = await prisma.order.count({ where: { discountCodeId: id } });

    if (usageCount === 0) {
      // never used by any order — safe to hard delete
      await prisma.discountCode.delete({ where: { id } });
    } else {
      // has order history attached — soft delete to preserve it
      await prisma.discountCode.update({ where: { id }, data: { isDeleted: true, isActive: false } });
    }

    revalidatePath("/admin/discounts");
    return { success: true, message: "Discount code deleted" };
  } catch (error) {
    console.error("deleteDiscountCode error:", error);
    return { success: false, message: "Something went wrong" };
  }
}

export async function getAllDiscountCodes() {
  await requireAdmin();
  return prisma.discountCode.findMany({
    where: { isDeleted: false },
    orderBy: { createdAt: "desc" },
  });
}

// ── Checkout-facing: apply/validate a code ──────────────────────────────

export async function applyDiscountCode(code: string, itemsPrice: number) {
  try {
    const trimmedCode = code.trim().toUpperCase();
    if (!trimmedCode) return { success: false, message: "Enter a code" };

    const discount = await prisma.discountCode.findUnique({ where: { code: trimmedCode } });

    const error = validateDiscountCode(discount, itemsPrice);
    if (error) {
      return { success: false, message: DISCOUNT_ERROR_MESSAGES[error] };
    }

    // discount is guaranteed non-null here since validateDiscountCode
    // returns CODE_NOT_FOUND for null
    return {
      success: true,
      message: "Promo code applied",
      discount: {
        id: discount!.id,
        code: discount!.code,
        type: discount!.type,
        value: discount!.value,
      },
    };
  } catch (error) {
    console.error("applyDiscountCode error:", error);
    return { success: false, message: "Something went wrong" };
  }
}

// Add this to your existing discount actions file

export async function recalculateDiscountUsage() {
  try {
    await requireAdmin();
    
    const discountCodes = await prisma.discountCode.findMany({
      where: { isDeleted: false },
    });

    const results = [];
    let updatedCount = 0;
    
    for (const discount of discountCodes) {
      // Count how many PAID orders used this discount code
      const paidOrdersCount = await prisma.order.count({
        where: {
          discountCodeId: discount.id,
          isPaid: true,
        },
      });

      // Only update if there's a discrepancy
      if (discount.usedCount !== paidOrdersCount) {
        await prisma.discountCode.update({
          where: { id: discount.id },
          data: { 
            usedCount: paidOrdersCount,
            // Optionally reactivate if usage is below maxUses
            ...(discount.maxUses !== null && paidOrdersCount < discount.maxUses 
              ? { isActive: true } 
              : {})
          },
        });
        
        results.push({
          code: discount.code,
          oldCount: discount.usedCount,
          newCount: paidOrdersCount,
        });
        updatedCount++;
      }
    }

    revalidatePath("/admin/discounts");
    
    return {
      success: true,
      message: `Updated ${updatedCount} discount code${updatedCount !== 1 ? 's' : ''}`,
      results,
    };
  } catch (error) {
    console.error("recalculateDiscountUsage error:", error);
    return { success: false, message: "Something went wrong" };
  }
}