"use server";

import {
  signInFormSchema,
  SignInError,
  ShippingAddress,
  ShippingAddressSchema,
  SignUpError,
  SignUpSchema,
} from "@/libs/validators";
import { z } from "zod";
import { auth, signIn, signOut } from "@/auth";
import { isRedirectError } from "next/dist/client/components/redirect-error";
import { prisma } from "@/db/db";
import { hashSync } from "bcrypt-ts-edge";
import { calcShipping } from "@/libs/shipping";
import { round2 } from "@/libs/helper";

interface ActionState {
  errors?: SignInError;
  success?: boolean;
  message?: string;
}

type SignUpFieldErrors = {
  name?: string[] | undefined;
  email?: string[] | undefined;
  password?: string[] | undefined;
  confirmPassword?: string[] | undefined;
};

export type SignUpActionState =
  | {}
  | { errors: SignUpFieldErrors; success?: undefined; message?: undefined }
  | { success: boolean; message: string; errors?: undefined };

// sign in with user credentials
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
      redirectTo: callbackUrl || "/products",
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

// sign up user
export async function signUpUser(
  callbackUrl: string,
  prevState: SignUpActionState,
  formData: FormData,
) {
  try {
    const SignUpData = Object.fromEntries(formData);
    const newUser = SignUpSchema.safeParse(SignUpData);

    if (!newUser.success) {
      const errors = z.flattenError(newUser.error).fieldErrors;
      return { errors };
    }

    const existingUser = await prisma.user.findFirst({
      where: { email: newUser.data.email },
    });
    if (existingUser) {
      return { success: false, message: "Email already exists" };
    }

    const plainPassword = newUser.data.password;
    const hashedPassword = hashSync(plainPassword, 10);

    await prisma.user.create({
      data: {
        name: newUser.data.name,
        email: newUser.data.email,
        password: hashedPassword,
      },
    });

    await signIn("credentials", {
      email: newUser.data.email,
      password: plainPassword,
      redirectTo: callbackUrl || "/products",
    });

    return { success: true, message: "Account created successfully" };
  } catch (error) {
    if (isRedirectError(error)) throw error;
    console.error("signUpUser error:", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}

// Get user by ID
export async function GetUserById(userId: string) {
  const user = await prisma.user.findFirst({ where: { id: userId } });
  if (!user) throw new Error("User not found");
  return user;
}

// update the user address — and recalc cart shipping to match the new address
export async function updateUserAddress(data: ShippingAddress) {
  try {
    const session = await auth();
    const currentUser = await prisma.user.findFirst({
      where: { id: session?.user?.id },
    });
    if (!currentUser) throw new Error("User not found");

    const address = ShippingAddressSchema.safeParse(data);
    if (!address.success) {
      const errors = z.flattenError(address.error).fieldErrors;
      return { success: false, errors };
    }

    await prisma.user.update({
      where: { id: currentUser.id },
      data: { address: address.data },
    });

    // recalc shipping on whatever cart this user currently has
    const cart = await prisma.cart.findFirst({ where: { userId: currentUser.id } });
    if (cart) {
      const shippingPrice = await calcShipping(address.data.state, address.data.city);
      const itemsPrice = Number(cart.itemsPrice);
      const taxPrice = Number(cart.taxPrice);
      const totalPrice = round2(itemsPrice + shippingPrice + taxPrice);

      await prisma.cart.update({
        where: { id: cart.id },
        data: { shippingPrice, totalPrice },
      });
    }

    return { success: true, message: "Address updated successfully" };
  } catch (error) {
    console.error("updateUserAddress error:", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}

// actions/user.action.ts — add this
export async function updateUserProfile(data: { name: string; email: string }) {
  try {
    const session = await auth();
    if (!session?.user?.id) throw new Error("Not authenticated");

    await prisma.user.update({
      where: { id: session.user.id },
      data: { name: data.name, email: data.email },
    });

    return { success: true, message: "Profile updated successfully" };
  } catch (error) {
    console.error("updateUserProfile error:", error);
    return { success: false, message: "Something went wrong. Please try again." };
  }
}