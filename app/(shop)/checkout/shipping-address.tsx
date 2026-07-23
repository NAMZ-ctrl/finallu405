"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { verifyAndMarkOrderPaid, createOrder } from "@/actions/order.action";
import { ShippingAddressSchema, NIGERIAN_STATES } from "@/libs/validators";
import { toast } from "sonner";
import { SubmitHandler } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Loader, MapPin, Mail, ChevronDown } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";
import { AppliedDiscount } from "./checkout-client";

const PaystackTrigger = dynamic(
  () => import("@/components/checkout/paystack-trigger"),
  { ssr: false },
);

type ShippingAddress = z.infer<typeof ShippingAddressSchema>;

const inputClass =
  "w-full bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground/50 py-2.5";

// FCT's enum value is "FCT", but almost nobody types "FCT" — show "Abuja (FCT)"
// in the dropdown while still storing the exact enum value underneath
function stateLabel(state: string) {
  return state === "FCT" ? "Abuja (FCT)" : state;
}

function Input({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {label}
      </label>
      <div
        className={`border-b pb-0.5 transition-colors duration-200 focus-within:border-foreground
          ${error ? "border-destructive" : "border-border"}`}
      >
        {children}
      </div>
      {error && <p className="text-xs text-destructive mt-0.5">{error}</p>}
    </div>
  );
}

function SelectInput({
  label,
  error,
  children,
  ...props
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
} & React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="flex flex-col gap-1">
      <label className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
        {label}
      </label>
      <div
        className={`relative border-b pb-0.5 transition-colors duration-200 focus-within:border-foreground
          ${error ? "border-destructive" : "border-border"}`}
      >
        <select
          className="w-full bg-transparent outline-none text-sm text-foreground py-2.5 appearance-none pr-6 cursor-pointer"
          {...props}
        >
          {children}
        </select>
        <ChevronDown className="pointer-events-none absolute right-0 top-1/2 -translate-y-1/2 size-3.5 text-muted-foreground" />
      </div>
      {error && <p className="text-xs text-destructive mt-0.5">{error}</p>}
    </div>
  );
}

interface ShippingAddressFormProps {
  onAddressChange?: (state: string, city: string) => void;
  totalPrice: number | null;
  currentShippingPrice: number | null;
  appliedDiscount?: AppliedDiscount | null;
  searchParams?: {
    source?: string;
    productId?: string;
    qty?: string;
    size?: string;
    color?: string;
  };
}

export default function ShippingAddressForm({
  onAddressChange,
  totalPrice,
  currentShippingPrice,
  appliedDiscount,
  searchParams,
}: ShippingAddressFormProps) {
  const router = useRouter();
  const [orderId, setOrderId] = useState<string | null>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const publicKey = process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "";
  const [isProcessing, setIsProcessing] = useState(false);

  const form = useForm<ShippingAddress>({
    resolver: zodResolver(ShippingAddressSchema),
    mode: "onBlur",
    defaultValues: {
      email: "",
      country: "Nigeria",
      firstName: "",
      lastName: "",
      address: "",
      suite: "",
      city: "",
      state: "" as ShippingAddress["state"],
      postalCode: "",
      phoneNumber: "",
    },
  });

  const stateName = form.watch("state");
  const cityName = form.watch("city");
  const email = form.watch("email");

  useEffect(() => {
    if (stateName) {
      onAddressChange?.(stateName, cityName);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateName, cityName]);

  const paystackConfig = {
    email: email || "placeholder@example.com",
    amount: Math.round((totalPrice ?? 0) * 100),
    publicKey,
    reference: orderId ?? "",
    currency: "NGN",
    metadata: {
      name: "405 Paystack Payment",
      custom_fields: [],
    },
  };

  const handlePaymentSuccess = (transaction: { reference: string }) => {
    if (!orderId) return;
    verifyAndMarkOrderPaid(orderId, transaction.reference).then((res) => {
      if (res.success) {
        router.push(`/order/${orderId}?token=${accessToken}`);
      } else {
        toast.error(res.message ?? "Payment verification failed");
      }
      setIsProcessing(false);
    });
  };

  const handlePaymentClose = () => {
    setIsProcessing(false);
    setOrderId(null);
  };

  const onSubmit: SubmitHandler<ShippingAddress> = async (data) => {
    if (currentShippingPrice === null) {
      toast.error("Please select your state to calculate shipping");
      return;
    }
    setIsProcessing(true);
    try {
      const orderRes = await createOrder(
        data,
        searchParams,
        currentShippingPrice,
        appliedDiscount?.code,
      );
      if (!orderRes.success || !orderRes.orderId) {
        toast.error(orderRes.message ?? "Could not create order");
        setIsProcessing(false);
        return;
      }
      setOrderId(orderRes.orderId);
      setAccessToken(orderRes.accessToken ?? null);
    } catch (err) {
      console.error("checkout error:", err);
      setIsProcessing(false);
    }
  };

  const locationNotSelected = currentShippingPrice === null;

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="max-w-md mx-auto py-10 px-4 flex flex-col gap-10"
    >
      {/* contact */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-base font-semibold">Contact</h2>
          <p className="text-xs text-muted-foreground">
            Your order confirmation will be sent here.
          </p>
        </div>

        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Input label="Email address" error={fieldState.error?.message}>
              <input
                {...field}
                type="email"
                placeholder="you@example.com"
                className={inputClass}
              />
            </Input>
          )}
        />

        <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3">
          <Mail className="size-4 text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 leading-relaxed">
            <span className="font-semibold">Check your spam or promotions folder</span> if you don't see
            our confirmation email — it's your only way to track your order status, since we don't
            require an account.
          </p>
        </div>

        <Controller
          name="phoneNumber"
          control={form.control}
          render={({ field, fieldState }) => (
            <Input label="Phone number" error={fieldState.error?.message}>
              <input
                {...field}
                placeholder="+234 800 000 0000"
                className={inputClass}
              />
            </Input>
          )}
        />
      </div>

      <div className="h-px bg-border" />

      {/* delivery */}
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-base font-semibold">Delivery</h2>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3 shrink-0" />
            <span>Nigeria only — international shipping coming soon.</span>
          </div>
        </div>

        <input type="hidden" {...form.register("country")} />

        <div className="grid grid-cols-2 gap-5">
          <Controller
            name="firstName"
            control={form.control}
            render={({ field, fieldState }) => (
              <Input label="First name" error={fieldState.error?.message}>
                <input {...field} placeholder="John" className={inputClass} />
              </Input>
            )}
          />
          <Controller
            name="lastName"
            control={form.control}
            render={({ field, fieldState }) => (
              <Input label="Last name" error={fieldState.error?.message}>
                <input {...field} placeholder="Doe" className={inputClass} />
              </Input>
            )}
          />
        </div>

        <Controller
          name="address"
          control={form.control}
          render={({ field, fieldState }) => (
            <Input label="Street address" error={fieldState.error?.message}>
              <input
                {...field}
                placeholder="123 Main Street"
                className={inputClass}
              />
            </Input>
          )}
        />

        <Controller
          name="suite"
          control={form.control}
          render={({ field }) => (
            <Input label="Apartment, suite, unit (optional)">
              <input {...field} placeholder="Flat 4B" className={inputClass} />
            </Input>
          )}
        />

        <div className="grid grid-cols-2 gap-5">
          <Controller
            name="state"
            control={form.control}
            render={({ field, fieldState }) => (
              <SelectInput label="State" error={fieldState.error?.message} {...field}>
                <option value="">Select state</option>
                {NIGERIAN_STATES.map((s) => (
                  <option key={s} value={s}>
                    {stateLabel(s)}
                  </option>
                ))}
              </SelectInput>
            )}
          />

          <Controller
            name="city"
            control={form.control}
            render={({ field, fieldState }) => (
              <Input label="City" error={fieldState.error?.message}>
                <input
                  {...field}
                  placeholder="e.g. Ikeja"
                  className={inputClass}
                />
              </Input>
            )}
          />
        </div>

        <Controller
          name="postalCode"
          control={form.control}
          render={({ field, fieldState }) => (
            <Input
              label="Postal code (optional)"
              error={fieldState.error?.message}
            >
              <input {...field} placeholder="100001" className={inputClass} />
            </Input>
          )}
        />
      </div>

      <div className="h-px bg-border" />

      {/* payment */}
      <div className="flex flex-col gap-5">
        <h2 className="text-base font-semibold">Payment</h2>

        <div className="flex items-center justify-between py-3 px-4 rounded-xl border border-foreground bg-foreground/[0.03]">
          <div className="flex items-center gap-3">
            <div className="w-4 h-4 rounded-full border-2 border-foreground flex items-center justify-center shrink-0">
              <div className="w-1.5 h-1.5 rounded-full bg-foreground" />
            </div>
            <span className="text-sm font-medium">Paystack</span>
          </div>
          <ShieldCheck className="size-4 text-muted-foreground" />
        </div>

        <p className="text-xs text-muted-foreground leading-relaxed">
          Clicking below will confirm your order and open Paystack to complete payment securely.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <Button
          type="submit"
          className="w-full h-12 rounded-xl bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
          disabled={isProcessing || locationNotSelected}
        >
          {isProcessing ? (
            <Loader className="size-4 animate-spin" />
          ) : locationNotSelected ? (
            "Select your state to continue"
          ) : (
            "Confirm order & pay"
          )}
        </Button>
        {locationNotSelected && (
          <p className="text-[11px] text-center text-muted-foreground">
            We need your state to calculate shipping before you can pay.
          </p>
        )}
      </div>

      {orderId && (
        <PaystackTrigger
          config={paystackConfig}
          onSuccess={handlePaymentSuccess}
          onClose={handlePaymentClose}
        />
      )}
    </form>
  );
}