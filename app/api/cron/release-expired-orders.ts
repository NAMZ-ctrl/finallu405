import { prisma } from "@/db/db";

export async function GET(req: Request) {
  const authHeader = req.headers.get("authorization");
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return new Response("Unauthorized", { status: 401 });
  }

  const expiredOrders = await prisma.order.findMany({
    where: {
      isPaid: false,
      stockReleased: false,
      expiresAt: { lte: new Date() },
    },
    include: { orderItems: true },
  });

  for (const order of expiredOrders) {
    await prisma.$transaction(async (tx) => {
      const freshOrder = await tx.order.findUnique({ where: { id: order.id } });
      if (!freshOrder || freshOrder.isPaid || freshOrder.stockReleased) return;

      for (const item of order.orderItems) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          select: { slug: true },
        });
        if (!product) continue;

        const variant = await tx.variant.findFirst({
          where: { product_id: product.slug, size: item.size, color: item.color ?? null },
        });
        if (variant) {
          await tx.variant.update({
            where: { id: variant.id },
            data: { quantity: { increment: item.qty } },
          });
        }
      }

      await tx.order.update({
        where: { id: order.id },
        data: { status: "CANCELLED", stockReleased: true },
      });
    });
  }

  return Response.json({ released: expiredOrders.length });
}