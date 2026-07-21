"use server";

import { prisma } from "@/db/db";

const LOW_STOCK_THRESHOLD = 5;
const NEW_ORDER_WINDOW_HOURS = 24;

export async function getAdminNotifications() {
  const since = new Date(Date.now() - NEW_ORDER_WINDOW_HOURS * 60 * 60 * 1000);

  const [newOrders, lowStockVariants] = await Promise.all([
    prisma.order.findMany({
      where: { isPaid: true, createdAt: { gte: since } },
      select: {
        id: true,
        guestEmail: true,
        totalPrice: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: 10,
    }),
    prisma.variant.findMany({
      where: { quantity: { lte: LOW_STOCK_THRESHOLD, gt: 0 } },
      select: {
        id: true,
        size: true,
        color: true,
        quantity: true,
        product: { select: { name: true, id: true } },
      },
      orderBy: { quantity: "asc" },
      take: 10,
    }),
  ]);

  return {
    newOrders: newOrders.map((o) => ({ ...o, totalPrice: Number(o.totalPrice) })),
    lowStock: lowStockVariants.map((v) => ({
      id: v.id,
      productId: v.product.id,
      productName: v.product.name,
      size: v.size,
      color: v.color,
      quantity: v.quantity,
    })),
    count: newOrders.length + lowStockVariants.length,
  };
}