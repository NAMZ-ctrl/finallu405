"use server";

import { sendNewDropAnnouncement } from "@/emails/index";
import { NewDropSchema } from "@/libs/validators";
import { z } from "zod";

export async function triggerNewDropEmail(data: z.infer<typeof NewDropSchema>) {
  const parsed = NewDropSchema.safeParse(data);

  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors;
    return { success: false, message: "Invalid input", errors };
  }

  const result = await sendNewDropAnnouncement(parsed.data);
  return result;
}