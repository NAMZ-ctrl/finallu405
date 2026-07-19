"use server";

import { prisma } from "@/db/db";
import { z } from "zod";
import { sendNewsletterWelcome } from "@/emails/index";

const subscribeSchema = z.object({
  email: z.email("Please enter a valid email address"),
});

export async function subscribeToNewsletter(prevState: any, formData: FormData) {
  try {
    const email = formData.get("email");
    const parsed = subscribeSchema.safeParse({ email });

    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message ?? "Invalid email",
      };
    }

    const existing = await prisma.subscriber.findUnique({
      where: { email: parsed.data.email },
    });

    if (existing) {
      return { success: true, message: "You're already on the list!" };
    }

    await prisma.subscriber.create({
      data: { email: parsed.data.email },
    });

    // fire-and-forget — don't block the user's success message on email delivery
    sendNewsletterWelcome({ email: parsed.data.email }).catch((err) =>
      console.error("Failed to send welcome email:", err),
    );

    return { success: true, message: "Welcome to the familia!" };
  } catch (error) {
    console.error("subscribeToNewsletter error:", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}