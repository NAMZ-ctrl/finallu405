// actions/email/index.ts
import { Resend } from "resend";
import { SENDER_EMAIL, APP_NAME } from "@/libs/constants";
import { prisma } from "@/db/db";
import PurchaseReceiptEmail from "@/emails/purchase-receipt";
import NewDropEmail from "./new-drop";
import NewsletterWelcomeEmail from "@/emails/newsletter-welcome";
import NewOrderNotificationEmail from "./new-order-notification";


const resend = new Resend(process.env.RESEND_API_KEY as string);
const BATCH_SIZE = 100; // Resend's batch send limit per call

// ─────────────────────────────────────────
// Purchase Receipt
// ─────────────────────────────────────────

export const sendPurchaseReceipt = async ({ orderId }: { orderId: string }) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { orderItems: true },
  });

  if (!order) {
    console.error(`sendPurchaseReceipt: order ${orderId} not found`);
    return { success: false, message: "Order not found" };
  }

  try {
    const { error } = await resend.emails.send({
      from: `${APP_NAME} <${SENDER_EMAIL}>`,
      to: order.guestEmail,
      subject: `Your ${APP_NAME} order receipt`,
      react: (
        <PurchaseReceiptEmail
          orderId={order.id}
          accessToken={order.accessToken}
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
  const subscribers = await prisma.subscriber.findMany({
    select: { email: true },
  });

  if (subscribers.length === 0) {
    return { success: false, message: "No subscribers to notify" };
  }

  const FAKE_DOMAINS = ["example.com", "test.com", "fake.com", "email.com"];
  const validEmails = subscribers
    .map((s) => s.email)
    .filter((email) => {
      const domain = email.split("@")[1]?.toLowerCase();
      return domain && !FAKE_DOMAINS.includes(domain);
    });

  if (validEmails.length === 0) {
    return { success: false, message: "No valid subscribers to notify" };
  }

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
          to: [email],
          subject: `${params.dropName} just landed`,
          react: <NewDropEmail {...params} />,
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
        ? `Sent to ${sentCount} subscribers`
        : `Sent to ${sentCount} subscribers, ${failedChunks.length} batch(es) failed`,
  };
}
// actions/email/index.ts — add this alongside your existing exports


export async function sendNewsletterWelcome({ email }: { email: string }) {
  try {
    const { error } = await resend.emails.send({
      from: `${APP_NAME} <${SENDER_EMAIL}>`,
      to: email,
      subject: "Welcome to the familia 🖤",
      react: (
        <NewsletterWelcomeEmail
          shopUrl={`${process.env.NEXT_PUBLIC_APP_URL}/collections/all-products`}
        />
      ),
    });

    if (error) {
      console.error("sendNewsletterWelcome Resend error:", error);
      return { success: false };
    }

    return { success: true };
  } catch (err) {
    console.error("sendNewsletterWelcome error:", err);
    return { success: false };
  }
}


// add alongside your existing exports

export const sendNewOrderNotification = async ({ orderId }: { orderId: string }) => {
  const order = await prisma.order.findUnique({
    where: { id: orderId },
    include: { orderItems: true },
  });

  if (!order) {
    console.error(`sendNewOrderNotification: order ${orderId} not found`);
    return { success: false };
  }

  const shippingAddress = order.shippingAddress as {
    firstName: string;
    lastName: string;
    address: string;
    suite?: string;
    city: string;
    state: string;
    phoneNumber: string;
  };

  try {
    const { error } = await resend.emails.send({
      from: `${APP_NAME} <${SENDER_EMAIL}>`,
      to: process.env.STORE_OWNER_EMAIL as string,
      subject: `New order — ${order.guestEmail}`,
      react: (
        <NewOrderNotificationEmail
          orderId={order.id}
          guestEmail={order.guestEmail}
          items={order.orderItems.map((item) => ({
            name: item.name,
            qty: item.qty,
            price: Number(item.price),
            size: item.size,
            color: item.color,
          }))}
          totalPrice={Number(order.totalPrice)}
          shippingAddress={shippingAddress}
          adminOrderUrl={`${process.env.NEXT_PUBLIC_APP_URL}/admin/orders`}
        />
      ),
    });

    if (error) {
      console.error("sendNewOrderNotification Resend error:", error);
      return { success: false };
    }

    return { success: true };
  } catch (err) {
    console.error("sendNewOrderNotification error:", err);
    return { success: false };
  }
};