import { Resend } from "resend";
import { SENDER_EMAIL, APP_NAME } from "@/libs/constants";
import { prisma } from "@/db/db";
import PurchaseReceiptEmail from "@/emails/purchase-receipt";
import NewDropEmail from "./new-drop";
import DiscountEmail from "./discount";
import ComingSoonEmail from "./coming-soon";
import RestockEmail from "./restock";
import NewsletterWelcomeEmail from "@/emails/newsletter-welcome";
import NewOrderNotificationEmail from "./new-order-notification";
import { ReactElement } from "react";

const resend = new Resend(process.env.RESEND_API_KEY as string);
const BATCH_SIZE = 100;
const FAKE_DOMAINS = ["example.com", "test.com", "fake.com", "email.com"];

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
          discountAmount={Number(order.discountAmount)}
          appliedCodeLabel={order.appliedCodeLabel}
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
// Shared bulk-announcement pipeline
// ─────────────────────────────────────────

async function sendBulkAnnouncement(
  subject: string,
  buildEmail: (email: string) => ReactElement,
  logLabel: string,
): Promise<{ success: boolean; message: string }> {
  const subscribers = await prisma.subscriber.findMany({
    select: { email: true },
  });

  if (subscribers.length === 0) {
    return { success: false, message: "No subscribers to notify" };
  }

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
          subject,
          react: buildEmail(email),
        })),
      );

      if (error) {
        console.error(`${logLabel} batch ${i} error:`, error);
        failedChunks.push(i);
      } else {
        sentCount += chunk.length;
      }
    } catch (err) {
      console.error(`${logLabel} batch ${i} threw:`, err);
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

// ─────────────────────────────────────────
// New Drop Announcement
// ─────────────────────────────────────────

interface SendNewDropParams {
  title: string;
  description: string;
  imageUrl?: string;
  shopUrl?: string;
}

export async function sendNewDropAnnouncement(params: SendNewDropParams) {
  return sendBulkAnnouncement(
    `${params.title} just landed`,
    () => <NewDropEmail {...params} />,
    "sendNewDropAnnouncement",
  );
}

// ─────────────────────────────────────────
// Discount Announcement
// ─────────────────────────────────────────

interface SendDiscountParams {
  title: string;
  description: string;
  imageUrl?: string;
  shopUrl?: string;
  discountCode: string;
  discountPercent: number;
}

export async function sendDiscountAnnouncement(params: SendDiscountParams) {
  return sendBulkAnnouncement(
    `${params.discountPercent}% off — ${params.title}`,
    () => <DiscountEmail {...params} />,
    "sendDiscountAnnouncement",
  );
}

// ─────────────────────────────────────────
// Coming Soon Announcement
// ─────────────────────────────────────────

interface SendComingSoonParams {
  title: string;
  description: string;
  imageUrl?: string;
  shopUrl?: string;
  launchDate: string;
}

export async function sendComingSoonAnnouncement(params: SendComingSoonParams) {
  return sendBulkAnnouncement(
    params.title,
    () => <ComingSoonEmail {...params} />,
    "sendComingSoonAnnouncement",
  );
}

// ─────────────────────────────────────────
// Restock Announcement
// ─────────────────────────────────────────

interface SendRestockParams {
  title: string;
  description: string;
  imageUrl?: string;
  shopUrl?: string;
}

export async function sendRestockAnnouncement(params: SendRestockParams) {
  return sendBulkAnnouncement(
    `${params.title} is back in stock`,
    () => <RestockEmail {...params} />,
    "sendRestockAnnouncement",
  );
}

// ─────────────────────────────────────────
// Newsletter Welcome
// ─────────────────────────────────────────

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

// ─────────────────────────────────────────
// New Order Notification
// ─────────────────────────────────────────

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
          itemsPrice={Number(order.itemsPrice)}
          shippingPrice={Number(order.shippingPrice)}
          taxPrice={Number(order.taxPrice)}
          discountAmount={Number(order.discountAmount)}
          appliedCodeLabel={order.appliedCodeLabel}
          totalPrice={Number(order.totalPrice)}
          shippingAddress={shippingAddress}
          adminOrderUrl={`${process.env.NEXT_PUBLIC_APP_URL}/admin/orders/${order.id}`}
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