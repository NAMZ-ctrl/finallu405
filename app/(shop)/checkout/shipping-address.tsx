"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { verifyAndMarkOrderPaid, createOrder } from "@/actions/order.action";
import { ShippingAddressSchema } from "@/libs/validators";
import { toast } from "sonner";
import { SubmitHandler } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Loader, ChevronDown, MapPin } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { State, City } from "country-state-city";
import { useRouter } from "next/navigation";
import dynamic from "next/dynamic";

const PaystackButton = dynamic(
  () => import("@/components/checkout/paystack-button"),
  { ssr: false },
);

type ShippingAddress = z.infer<typeof ShippingAddressSchema>;
const NG = "NG";

const inputClass =
  "w-full bg-transparent outline-none text-sm text-foreground placeholder:text-muted-foreground/50 py-2.5";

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
          className="w-full bg-transparent outline-none text-sm text-foreground py-2.5 appearance-none pr-6 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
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

  const [stateIso, setStateIso] = useState("");
  const stateName = form.watch("state");
  const cityName = form.watch("city");
  const email = form.watch("email");

  const states = useMemo(() => State.getStatesOfCountry(NG), []);
  const cities = useMemo(
    () => (stateIso ? City.getCitiesOfState(NG, stateIso) : []),
    [stateIso],
  );

  // Lagos is the only state where we offer a city dropdown; everywhere
  // else the admin/user types the city manually.
  const isLagos = stateName === "Lagos";

  useEffect(() => {
    form.setValue("city", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateName]);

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
      );
      if (!orderRes.success || !orderRes.orderId) {
        toast.error(orderRes.message ?? "Could not create order");
        setIsProcessing(false);
        return;
      }
      setOrderId(orderRes.orderId);
      setAccessToken(orderRes.accessToken ?? null);
      setIsProcessing(false);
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
          <p className="text-[11px] text-muted-foreground/70">
            Don&apos;t see it? Check your spam or promotions folder.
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

      {/* divider */}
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
              <SelectInput
                label="State"
                error={fieldState.error?.message}
                value={stateIso}
                onChange={(e) => {
                  const iso = e.target.value;
                  setStateIso(iso);
                  const name =
                    states.find((s) => s.isoCode === iso)?.name ?? "";
                  field.onChange(name);
                }}
              >
                <option value="">Select state</option>
                {states.map((s) => (
                  <option key={s.isoCode} value={s.isoCode}>
                    {s.name}
                  </option>
                ))}
              </SelectInput>
            )}
          />

          <Controller
            name="city"
            control={form.control}
            render={({ field, fieldState }) =>
              isLagos && cities.length > 0 ? (
                <SelectInput
                  label="City"
                  error={fieldState.error?.message}
                  disabled={!stateIso}
                  {...field}
                >
                  <option value="">Select city</option>
                  {cities.map((city) => (
                    <option key={city.name} value={city.name}>
                      {city.name}
                    </option>
                  ))}
                </SelectInput>
              ) : (
                <Input label="City" error={fieldState.error?.message}>
                  <input
                    {...field}
                    disabled={!stateIso}
                    placeholder="e.g. Ikeja"
                    className={`${inputClass} disabled:opacity-40`}
                  />
                </Input>
              )
            }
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

      {/* divider */}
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
          You'll be redirected to Paystack to complete payment securely after
          confirming your order.
        </p>
      </div>

      {/* cta */}
      {!orderId ? (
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
      ) : (
        <PaystackButton
          config={paystackConfig}
          onSuccess={handlePaymentSuccess}
          onClose={handlePaymentClose}
          disabled={isProcessing}
          className="w-full h-12 flex items-center justify-center rounded-xl bg-foreground text-background text-sm font-medium hover:opacity-90 transition-opacity disabled:opacity-60"
        >
          {isProcessing ? (
            <Loader className="size-4 animate-spin" />
          ) : (
            "Complete payment →"
          )}
        </PaystackButton>
      )}
    </form>
  );
}