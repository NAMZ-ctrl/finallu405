import SignIn from "@/components/auth/sign-in";
import Image from "next/image";
import logo from "@/assets/405logo.png";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";

export const metadata: Metadata = { title: "Sign In — 405" };

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ callbackUrl?: string }>;
}) {
  const { callbackUrl } = await searchParams;
  const destination = callbackUrl ?? "/collections/all-products";

  const session = await auth();
  console.log(session)
  if (session) redirect(destination);

  return (
    <div className="min-h-screen flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        {/* logo */}
        <div className="flex flex-col items-center mb-10">
          <Image
            src={logo}
            width={80}
            alt="405 logo"
            className="h-auto mb-5"
            priority
          />
          <h1 className="text-sm font-medium tracking-[0.2em] uppercase text-muted-foreground">
            Welcome back
          </h1>
        </div>

        {/* form card */}
        <div className="border border-border rounded-2xl px-8 py-10 bg-background shadow-sm">
          <div className="mb-7">
            <h2 className="text-lg font-semibold tracking-tight">Sign in</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Enter your details to continue
            </p>
          </div>

          <SignIn callbackUrl={destination} />
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          &copy; {new Date().getFullYear()} 405. All rights reserved.
        </p>
      </div>
    </div>
  );
}