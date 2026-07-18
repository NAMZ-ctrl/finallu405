import { auth } from "@/auth";
import { getCheckoutData } from "@/libs/checkout";
import { Metadata } from "next";
import { redirect } from "next/navigation";
import CheckoutClient from "./checkout-client";

export const metadata: Metadata = { title: "Checkout" };

interface CheckoutPageProps {
  searchParams: Promise<{
    source?: string;
    productId?: string;
    qty?: string;
    size?: string;
    color?: string;
  }>;
}

export default async function CheckOutPage({ searchParams }: CheckoutPageProps) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) redirect("/login?callbackUrl=/shipping-address");

  const params = await searchParams;
  const checkoutData = await getCheckoutData(userId, params);
  console.log("checkout data", checkoutData)
  if (!checkoutData || checkoutData.items.length === 0) redirect("/cart");

  return (
    <div className="min-h-screen grid md:grid-cols-[1fr_420px] lg:grid-cols-[1fr_480px]">
      <CheckoutClient
        initialCart={checkoutData}
        searchParams={params}
      />
    </div>
  );
}