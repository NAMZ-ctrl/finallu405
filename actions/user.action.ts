"use server";

import { signInFormSchema, SignInError } from "@/libs/validators";
import { z } from "zod";
import { signIn, signOut } from "@/auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { prisma } from "@/db/db";

interface ActionState {
  errors?: SignInError;
  success?: boolean;
  message?: string;
}

// admin-only sign-in now — no public sign-up exists anymore
export async function signInWithCredentials(
  callbackUrl: string,
  prevState: ActionState,
  formData: FormData,
): Promise<ActionState> {
  try {
    const signInData = Object.fromEntries(formData);
    const user = signInFormSchema.safeParse(signInData);
    if (!user.success) {
      const errors = z.flattenError(user.error).fieldErrors;
      return { errors };
    }
    await signIn("credentials", {
      email: user.data.email,
      password: user.data.password,
      redirectTo: callbackUrl || "/admin",
    });
    return { success: true, message: "Signed in Successfully" };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("signInWithCredentials error:", error);
    return { success: false, message: "Invalid email or password" };
  }
}

export async function signOutUser() {
  await signOut();
}

// still useful for admin-context lookups (e.g. admin user management page)
export async function GetUserById(userId: string) {
  const user = await prisma.user.findFirst({ where: { id: userId } });
  if (!user) throw new Error("User not found");
  return user;
}