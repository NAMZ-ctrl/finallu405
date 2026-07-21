"use server";

import { prisma } from "@/db/db";

export async function searchAdmin(query: string) {
  const trimmed = query.trim();
  if (!trimmed) return { orders: [], products: [] };

  const [orders, products] = await Promise.all([
    prisma.order.findMany({
      where: {
        OR: [
          { guestEmail: { contains: trimmed, mode: "insensitive" } },
          { id: { equals: trimmed.length === 36 ? trimmed : undefined } },
        ],
      },
      select: {
        id: true,
        guestEmail: true,
        totalPrice: true,
        status: true,
        createdAt: true,
      },
      take: 5,
      orderBy: { createdAt: "desc" },
    }),
    prisma.product.findMany({
      where: { name: { contains: trimmed, mode: "insensitive" } },
      select: { id: true, name: true, slug: true, price: true, images: true },
      take: 5,
    }),
  ]);

  return {
    orders: orders.map((o) => ({ ...o, totalPrice: Number(o.totalPrice) })),
    products,
  };
}