"use server";

import { prisma } from "@/db/db";
import { insertProductSchema, updateProductSchema } from "@/libs/validators";
import { revalidatePath } from "next/cache";
import z from "zod";

const PAGE_SIZE = 10;
export async function getLatestProducts() {
  const data = await prisma.product.findMany({
    orderBy: {
      createdAt: "desc",
    },
  });
  return data;
}

// get single product by slug
export async function getProductBySlug(slug: string) {
  const data = await prisma.product.findFirst({
    where: {
      slug: slug,
    },
  });
  return data;
}

// get single product by id
// actions/products.actions.ts
export async function getProductById(id: string) {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      sizes: true,
      colors: true,
    },
  });
  return product;
}

export async function getSizesBySlug(slug: string) {
  const size = await prisma.size.findMany({
    where: {
      product_id: slug,
    },
  });
  return size;
}

export async function getColorsBySlug(slug: string) {
  const colors = await prisma.color.findMany({
    where: {
      product_id: slug,
    },
  });
  return colors;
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
    orderBy: {createdAt: "desc"},
    skip: offset,
    take: limit,
  });

  const dataCount = await prisma.product.count();

  return {
    products,
    totalPages: Math.ceil(dataCount / limit),
  };
}

export async function deleteProduct(id: string) {
  try {
    const productExists = await prisma.product.findUnique({
      where: { id: id },
    });

    if (!productExists) throw new Error("Product not found");

    await prisma.product.delete({
      where: { id: id },
    });

    revalidatePath("/admin/products");

    return {
      success: true,
      message: "Product deleted successfully",
    };
  } catch (error) {
    return {
      success: false,
      message: "Failed to delete product",
    };
  }
}

// create a product
export async function createProduct(data: z.infer<typeof insertProductSchema>) {
  try {
    const product = insertProductSchema.safeParse(data);
    if (!product.success) {
      const errors = z.flattenError(product.error)["fieldErrors"];
      return { success: false, errors };
    }

    const { sizes, colors, ...productData } = product.data;

    await prisma.product.create({
      data: {
        ...productData,
        sizes: {
          create: sizes,
        },
        colors: {
          create: colors,
        },
      },
    });

    revalidatePath("/admin/products");

    return {
      success: true,
      message: "Product created successfully",
    };
  } catch (error) {
    console.error("createProduct error:", error);
    return {
      success: false,
      message: "Something went wrong",
    };
  }
}

// update a product
export async function updateProduct(data: z.infer<typeof updateProductSchema>) {
  try {
    const product = updateProductSchema.safeParse(data);
    if (!product.success) {
      const errors = z.flattenError(product.error)["fieldErrors"];
      return { success: false, errors };
    }

    const exist = await prisma.product.findFirst({
      where: { id: product.data.id },
    });
    if (!exist) return { success: false, message: "Product not found" };

    const { id, sizes, colors, ...productData } = product.data;

    await prisma.$transaction(async (tx) => {
      // wholesale replace: clear existing sizes/colors, then recreate from the submitted form
      await tx.size.deleteMany({ where: { product_id: exist.slug } });
      await tx.color.deleteMany({ where: { product_id: exist.slug } });

      await tx.product.update({
        where: { id },
        data: {
          ...productData,
          sizes: { create: sizes },
          colors: { create: colors },
        },
      });
    });

    revalidatePath("/admin/products");

    return {
      success: true,
      message: "Product updated successfully",
    };
  } catch (error) {
    console.error("updateProduct error:", error);
    return {
      success: false,
      message: "Something went wrong",
    };
  }
}
