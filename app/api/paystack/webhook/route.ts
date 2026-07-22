import crypto from "crypto";
import { prisma } from "@/db/db";

async function finalizeOrderPaymentFromWebhook(orderId: string, paystackData: any) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.isPaid) return;

  const expectedAmountInKobo = Math.round(Number(order.totalPrice) * 100);
  if (paystackData.amount !== expectedAmountInKobo) {
    console.error(`Webhook amount mismatch for order ${orderId}`);
    return;
  }

  await prisma.$transaction(async (tx) => {
    const freshOrder = await tx.order.findUnique({ where: { id: orderId } });
    if (!freshOrder || freshOrder.isPaid) return;

    await tx.order.update({
      where: { id: orderId },
      data: {
        isPaid: true,
        paidAt: new Date(),
        status: "PROCESSING",
        expiresAt: null,
        paymentResult: {
          reference: paystackData.reference,
          status: paystackData.status,
          channel: paystackData.channel,
        },
      },
    });
  });

  const { sendPurchaseReceipt, sendNewOrderNotification } = await import("@/emails");
  await sendPurchaseReceipt({ orderId });
  sendNewOrderNotification({ orderId }).catch((err) =>
    console.error("Webhook: failed to send new order notification:", err),
  );
}

export async function POST(req: Request) {
  const body = await req.text();
  const signature = req.headers.get("x-paystack-signature");

  const hash = crypto
    .createHmac("sha512", process.env.PAYSTACK_SECRET_KEY!)
    .update(body)
    .digest("hex");

  if (hash !== signature) {
    return new Response("Invalid signature", { status: 401 });
  }

  const event = JSON.parse(body);

  if (event.event === "charge.success") {
    // reference was set to the order's id when payment was initialized
    await finalizeOrderPaymentFromWebhook(event.data.reference, event.data);
  }

  return new Response("OK", { status: 200 });
}