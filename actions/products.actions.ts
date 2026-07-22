"use server";

import { prisma } from "@/db/db";
import { insertProductSchema, updateProductSchema } from "@/libs/validators";
import { revalidatePath } from "next/cache";
import z from "zod";

const PAGE_SIZE = 10;

export async function getLatestProducts() {
  return prisma.product.findMany({
    orderBy: { displayOrder: "asc" },
  });
}

export async function updateProductOrder(orderedIds: string[]) {
  try {
    await prisma.$transaction(
      orderedIds.map((id, index) =>
        prisma.product.update({
          where: { id },
          data: { displayOrder: index },
        }),
      ),
    );
    revalidatePath("/admin/products");
    revalidatePath("/collections/all-products");
    return { success: true, message: "Arrangement saved" };
  } catch (error) {
    console.error("updateProductOrder error:", error);
    return { success: false, message: "Failed to save arrangement" };
  }
}

export async function getProductBySlug(slug: string) {
  return prisma.product.findFirst({ where: { slug } });
}

export async function getProductById(id: string) {
  return prisma.product.findUnique({
    where: { id },
    include: { variants: true },
  });
}

export async function getVariantsBySlug(slug: string) {
  return prisma.variant.findMany({ where: { product_id: slug } });
}

export async function getAllProducts({
  query,
  limit = PAGE_SIZE,
  page,
  category,
}: {
  page: number;
  limit?: number;
  query?: string;
  category?: string;
}) {
  const offset = (page - 1) * limit;
  const products = await prisma.product.findMany({
    orderBy: { displayOrder: "asc" },
    skip: offset,
    take: limit,
  });
  const dataCount = await prisma.product.count();
  return { products, totalPages: Math.ceil(dataCount / limit) };
}

export async function deleteProduct(id: string) {
  try {
    const productExists = await prisma.product.findUnique({ where: { id } });
    if (!productExists) throw new Error("Product not found");
    await prisma.product.delete({ where: { id } });
    revalidatePath("/admin/products");
    return { success: true, message: "Product deleted successfully" };
  } catch {
    return { success: false, message: "Failed to delete product" };
  }
}

export async function createProduct(data: z.infer<typeof insertProductSchema>) {
  try {
    const product = insertProductSchema.safeParse(data);
    if (!product.success) {
      return { success: false, errors: z.flattenError(product.error).fieldErrors };
    }

    const { variants, ...productData } = product.data;

    await prisma.product.create({
      data: {
        ...productData,
        variants: { create: variants },
      },
    });

    revalidatePath("/admin/products");
    return { success: true, message: "Product created successfully" };
  } catch (error) {
    console.error("createProduct error:", error);
    return { success: false, message: "Something went wrong" };
  }
}

export async function updateProduct(data: z.infer<typeof updateProductSchema>) {
  try {
    const product = updateProductSchema.safeParse(data);
    if (!product.success) {
      return { success: false, errors: z.flattenError(product.error).fieldErrors };
    }

    const exist = await prisma.product.findFirst({ where: { id: product.data.id } });
    if (!exist) return { success: false, message: "Product not found" };

    const { id, variants, ...productData } = product.data;

    await prisma.$transaction(async (tx) => {
      await tx.variant.deleteMany({ where: { product_id: exist.slug } });
      await tx.product.update({
        where: { id },
        data: {
          ...productData,
          variants: { create: variants },
        },
      });
    });

    revalidatePath("/admin/products");
    return { success: true, message: "Product updated successfully" };
  } catch (error) {
    console.error("updateProduct error:", error);
    return { success: false, message: "Something went wrong" };
  }
}

export async function getProductCategories(): Promise<string[]> {
  const results = await prisma.product.findMany({
    select: { category: true },
    distinct: ["category"],
    orderBy: { category: "asc" },
  });
  return results.map((r) => r.category);
}

export async function getFilteredProducts({
  category,
  availability,
  minPrice,
  maxPrice,
}: {
  category?: string;
  availability?: string;
  minPrice?: number;
  maxPrice?: number;
}) {
  const where: any = {};

  if (category) {
    where.category = { equals: category, mode: "insensitive" };
  }

  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {
      ...(minPrice !== undefined && { gte: minPrice }),
      ...(maxPrice !== undefined && { lte: maxPrice }),
    };
  }

  if (availability === "in_stock") {
    where.variants = { some: { quantity: { gt: 0 } } };
  } else if (availability === "out_of_stock") {
    where.variants = { every: { quantity: { lte: 0 } } };
  }

  return prisma.product.findMany({
    where,
    orderBy: { displayOrder: "asc" },
    include: { variants: true },
  });
}