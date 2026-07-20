"use server";

import {
  sendNewDropAnnouncement,
  sendDiscountAnnouncement,
  sendComingSoonAnnouncement,
  sendRestockAnnouncement,
} from "@/emails/index";
import { AnnouncementSchema, AnnouncementInput } from "@/libs/validators";
import { z } from "zod";

type ActionResult = {
  success: boolean;
  message?: string;
  errors?: Record<string, string[] | undefined>;
};

export async function triggerAnnouncementEmail(
  data: AnnouncementInput
): Promise<ActionResult> {
  const parsed = AnnouncementSchema.safeParse(data);

  if (!parsed.success) {
    const errors = z.flattenError(parsed.error).fieldErrors;
    return { success: false, message: "Invalid input", errors };
  }

  const value = parsed.data;

  switch (value.type) {
    case "NEW_DROP":
      return sendNewDropAnnouncement(value);

    case "DISCOUNT":
      // superRefine already guarantees discountCode/discountPercent are
      // present whenever type === "DISCOUNT" — the schema's static type
      // just can't express that conditional requirement, so we assert it
      // here rather than re-typing the whole schema as a union.
      return sendDiscountAnnouncement({
        ...value,
        discountCode: value.discountCode as string,
        discountPercent: value.discountPercent as number,
      });

    case "COMING_SOON":
      // same reasoning — superRefine guarantees launchDate is present here
      return sendComingSoonAnnouncement({
        ...value,
        launchDate: value.launchDate as string,
      });

    case "RESTOCK":
      return sendRestockAnnouncement(value);

    default: {
      // Narrowing works on value.type (the switched discriminant), not on
      // `value` itself — the schema is a flat object, not a union, so
      // `value` never narrows to `never` even after exhausting all cases.
      const _exhaustive: never = value.type;
      throw new Error(`Unhandled announcement type: ${_exhaustive}`);
    }
  }
}