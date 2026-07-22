"use server";

import { prisma } from "@/db/db";
import { auth } from "@/auth";
import { hashSync, compareSync } from "bcrypt-ts-edge";
import crypto from "crypto";
import { Resend } from "resend";
import { SENDER_EMAIL, APP_NAME } from "@/libs/constants";
import { render } from "@react-email/render";
import AdminOtpEmail from "@/emails/admin-otp";
import { z } from "zod";

const resend = new Resend(process.env.RESEND_API_KEY as string);
const OTP_EXPIRY_MINUTES = 10;

const requestChangeSchema = z.object({
  newEmail: z.email().optional(),
  newPassword: z.string().min(6).optional(),
}).refine((d) => d.newEmail || d.newPassword, {
  message: "Provide a new email and/or password",
});

function generateOtp(): string {
  return crypto.randomInt(100000, 999999).toString();
}

// step 1: admin requests a change, OTP is sent to their CURRENT email
export async function requestAdminAccountChange(input: {
  newEmail?: string;
  newPassword?: string;
}) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "admin") {
      return { success: false, message: "Not authorized" };
    }

    const parsed = requestChangeSchema.safeParse(input);
    if (!parsed.success) {
      return { success: false, message: parsed.error.issues[0]?.message ?? "Invalid input" };
    }

    const currentUser = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!currentUser) return { success: false, message: "User not found" };

    // if changing email, make sure the new one isn't already taken
    if (parsed.data.newEmail) {
      const existing = await prisma.user.findUnique({ where: { email: parsed.data.newEmail } });
      if (existing && existing.id !== currentUser.id) {
        return { success: false, message: "That email is already in use" };
      }
    }

    const otp = generateOtp();
    const otpHash = hashSync(otp, 10);

    // invalidate any previous pending requests for this user
    await prisma.adminChangeOtp.deleteMany({ where: { userId: currentUser.id } });

    await prisma.adminChangeOtp.create({
      data: {
        userId: currentUser.id,
        otpHash,
        pendingEmail: parsed.data.newEmail,
        pendingPassword: parsed.data.newPassword ? hashSync(parsed.data.newPassword, 10) : null,
        expiresAt: new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
      },
    });

    // sent to the CURRENT email, not the new one — this is the identity check
    await resend.emails.send({
      from: `${APP_NAME} <${SENDER_EMAIL}>`,
      to: currentUser.email,
      subject: "Your verification code",
      react: <AdminOtpEmail otp={otp}/>
    });

    return { success: true, message: `A verification code was sent to ${currentUser.email}` };
  } catch (error) {
    console.error("requestAdminAccountChange error:", error);
    return { success: false, message: "Something went wrong" };
  }
}

// step 2: admin submits the OTP, change is applied if valid
export async function confirmAdminAccountChange(otp: string) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "admin") {
      return { success: false, message: "Not authorized" };
    }

    const pending = await prisma.adminChangeOtp.findFirst({
      where: { userId: session.user.id },
      orderBy: { createdAt: "desc" },
    });

    if (!pending) {
      return { success: false, message: "No pending change request. Please start over." };
    }

    if (pending.expiresAt < new Date()) {
      await prisma.adminChangeOtp.delete({ where: { id: pending.id } });
      return { success: false, message: "Code expired. Please request a new one." };
    }

    const isValid = compareSync(otp, pending.otpHash);
    if (!isValid) {
      return { success: false, message: "Incorrect code" };
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...(pending.pendingEmail ? { email: pending.pendingEmail } : {}),
        ...(pending.pendingPassword ? { password: pending.pendingPassword } : {}),
      },
    });

    await prisma.adminChangeOtp.delete({ where: { id: pending.id } });

    return { success: true, message: "Account updated successfully" };
  } catch (error) {
    console.error("confirmAdminAccountChange error:", error);
    return { success: false, message: "Something went wrong" };
  }
}