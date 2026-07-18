// actions/email/index.ts
import { Resend } from "resend";
import { SENDER_EMAIL, APP_NAME } from "@/libs/constants";
import { prisma } from "@/db/db";
import PurchaseReceiptEmail from "@/emails/purchase-receipt";
import NewDropEmail from "./new-drop";
import {render} from "@react-email/render"

const resend = new Resend(process.env.RESEND_API_KEY as string);
const BATCH_SIZE = 100; // Resend's batch send limit per call

// ─────────────────────────────────────────
// Purchase Receipt
// ─────────────────────────────────────────

export const sendPurchaseReceipt = async ({ orderId }: { orderId: string }) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      user: { select: { name: true, email: true } },
      orderItems: true,
    },
  });

  if (!order) {
    console.error(`sendPurchaseReceipt: order ${orderId} not found`);
    return { success: false, message: "Order not found" };
  }

  try {
  const { error } = await resend.emails.send({
    from: `${APP_NAME} <${SENDER_EMAIL}>`,
    to: order.user.email,
    subject: `Your ${APP_NAME} order receipt`,
    react: (
      <PurchaseReceiptEmail
        orderId={order.id}
        customerName={order.user.name}
        items={order.orderItems.map((item) => ({
          name: item.name,
          qty: item.qty,
          price: Number(item.price),
          size: item.size,
          color: item.color,
        }))}
        itemsPrice={Number(order.itemsPrice)}
        shippingPrice={Number(order.shippingPrice)}
        taxPrice={Number(order.taxPrice)}
        totalPrice={Number(order.totalPrice)}
        createdAt={order.createdAt}
      />
    ),
  });


    if (error) {
      console.error("sendPurchaseReceipt Resend error:", error);
      return { success: false, message: "Failed to send receipt email" };
    }

    return { success: true };
  } catch (err) {
    console.error("sendPurchaseReceipt error:", err);
    return { success: false, message: "Failed to send receipt email" };
  }
};

// ─────────────────────────────────────────
// New Drop Announcement
// ─────────────────────────────────────────

interface SendNewDropParams {
  dropName: string;
  dropDescription: string;
  imageUrl: string;
  shopUrl: string;
}

export async function sendNewDropAnnouncement(params: SendNewDropParams) {
  const users = await prisma.user.findMany({
    select: { email: true },
  });

  if (users.length === 0) {
    return { success: false, message: "No users to notify" };
  }

  // filter out obviously fake/placeholder addresses so one bad seed/test
  // account doesn't fail an entire batch
  const FAKE_DOMAINS = ["example.com", "test.com", "fake.com", "email.com"];
  const validEmails = users
    .map((u) => u.email)
    .filter((email) => {
      const domain = email.split("@")[1]?.toLowerCase();
      return domain && !FAKE_DOMAINS.includes(domain);
    });

  if (validEmails.length === 0) {
    return { success: false, message: "No valid users to notify" };
  }

  const emailHtml = await render(<NewDropEmail {...params} />);

  const chunks: string[][] = [];
  for (let i = 0; i < validEmails.length; i += BATCH_SIZE) {
    chunks.push(validEmails.slice(i, i + BATCH_SIZE));
  }

  let sentCount = 0;
  const failedChunks: number[] = [];

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i];
    try {
      const { error } = await resend.batch.send(
        chunk.map((email) => ({
          from: `${APP_NAME} <${SENDER_EMAIL}>`,
          to: email,
          subject: `${params.dropName} just landed`,
          react: emailHtml,
        })),
      );

      if (error) {
        console.error(`sendNewDropAnnouncement batch ${i} error:`, error);
        failedChunks.push(i);
      } else {
        sentCount += chunk.length;
      }
    } catch (err) {
      console.error(`sendNewDropAnnouncement batch ${i} threw:`, err);
      failedChunks.push(i);
    }
  }

  return {
    success: failedChunks.length === 0,
    message:
      failedChunks.length === 0
        ? `Sent to ${sentCount} users`
        : `Sent to ${sentCount} users, ${failedChunks.length} batch(es) failed`,
  };
}