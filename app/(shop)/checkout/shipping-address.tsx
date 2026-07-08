"use client";

import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ShippingAddressSchema, NIGERIAN_STATES } from "@/libs/validators";
import { SubmitHandler } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { CircleHelp, Info } from "lucide-react";
import { startTransition, useEffect, useMemo, useState } from "react";
import { updateUserAddress } from "@/actions/user.action";
import { State, City } from "country-state-city";

type ShippingAddress = z.infer<typeof ShippingAddressSchema>;
const NG = "NG";

// reusable floating-label field wrapper
function Field({
  label,
  error,
  children,
  icon,
}: {
  label: string;
  error?: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
}) {
  return (
    <div className="grid gap-1">
      <div
        className={`relative flex items-center border rounded-lg bg-background transition-colors focus-within:border-foreground
          ${error ? "border-destructive" : "border-input"}`}
      >
        <div className="flex-1 px-3 pt-2 pb-1.5">
          <span className="block text-[11px] text-muted-foreground leading-none mb-1">
            {label}
          </span>
          {children}
        </div>
        {icon && (
          <div className="pr-3 text-muted-foreground shrink-0">{icon}</div>
        )}
      </div>
      {error && <p className="text-xs text-destructive px-1">{error}</p>}
    </div>
  );
}

// floating-label select
function SelectField({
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
    <div className="grid gap-1">
      <div
        className={`relative border rounded-lg bg-background transition-colors focus-within:border-foreground
          ${error ? "border-destructive" : "border-input"}`}
      >
        <span className="block text-[11px] text-muted-foreground leading-none pt-2 px-3 mb-1">
          {label}
        </span>
        <select
          className="w-full bg-transparent border-none outline-none text-sm text-foreground px-3 pb-1.5 appearance-none pr-8 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          {...props}
        >
          {children}
        </select>
        <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
            <path
              d="M2 4l4 4 4-4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
      </div>
      {error && <p className="text-xs text-destructive px-1">{error}</p>}
    </div>
  );
}

interface ShippingAddressFormProps {
  onAddressChange?: (state: string, city: string) => void;
}

export default function ShippingAddressForm({ onAddressChange }: ShippingAddressFormProps) {
  const form = useForm<ShippingAddress>({
    resolver: zodResolver(ShippingAddressSchema),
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

  // form.state holds the real state NAME (e.g. "Lagos"), matching the z.enum.
  // We keep a separate local isoCode just to drive the City lookup from country-state-city.
  const [stateIso, setStateIso] = useState("");
  const stateName = form.watch("state");
  const cityName = form.watch("city");

  const states = useMemo(() => State.getStatesOfCountry(NG), []);
  const cities = useMemo(
    () => (stateIso ? City.getCitiesOfState(NG, stateIso) : []),
    [stateIso],
  );

  useEffect(() => {
    form.setValue("city", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateName]);

  // notify the parent (CheckoutClient) whenever state/city changes,
  // so the order summary shipping price recalculates live
  useEffect(() => {
    if (stateName) {
      onAddressChange?.(stateName, cityName);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stateName, cityName]);

  const onSubmit: SubmitHandler<ShippingAddress> = async (data) => {
    startTransition(async () => {
      const res = await updateUserAddress(data);
      if (!res.success) {
        console.log("error", res);
        return;
      }
    });
  };

  return (
    <form
      onSubmit={form.handleSubmit(onSubmit)}
      className="max-w-lg mx-auto py-8 px-4 grid gap-8"
    >
      {/* Nigeria-only notice */}
      <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/40 px-4 py-3 text-sm text-muted-foreground">
        <Info className="size-4 mt-0.5 shrink-0" />
        <span>We currently only deliver within Nigeria. Other countries are coming soon.</span>
      </div>

      {/* Contact */}
      <section className="grid gap-3">
        <h2 className="text-lg font-medium">Contact</h2>
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field
              label="Email"
              error={fieldState.error?.message}
              icon={<CircleHelp className="size-4" />}
            >
              <input
                {...field}
                placeholder="you@example.com"
                className="w-full bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground"
              />
            </Field>
          )}
        />
      </section>

      {/* Delivery */}
      <section className="grid gap-3">
        <h2 className="text-lg font-medium">Delivery</h2>

        {/* country fixed to Nigeria, hidden field keeps it in the form payload */}
        <input type="hidden" {...form.register("country")} />
        <Field label="Country / Region">
          <span className="text-sm text-foreground">Nigeria</span>
        </Field>

        {/* first + last name */}
        <div className="grid grid-cols-2 gap-3">
          <Controller
            name="firstName"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field label="First name" error={fieldState.error?.message}>
                <input
                  {...field}
                  placeholder="John"
                  className="w-full bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground"
                />
              </Field>
            )}
          />
          <Controller
            name="lastName"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field label="Last name" error={fieldState.error?.message}>
                <input
                  {...field}
                  placeholder="Doe"
                  className="w-full bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground"
                />
              </Field>
            )}
          />
        </div>

        {/* address */}
        <Controller
          name="address"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field label="Address" error={fieldState.error?.message}>
              <input
                {...field}
                placeholder="123 Main St"
                className="w-full bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground"
              />
            </Field>
          )}
        />

        {/* suite — optional */}
        <Controller
          name="suite"
          control={form.control}
          render={({ field }) => (
            <Field label="Apartment, suite, etc. (optional)">
              <input
                {...field}
                className="w-full bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground"
              />
            </Field>
          )}
        />

        {/* state + city + postal */}
        <div className="grid grid-cols-3 gap-3">
          <Controller
            name="state"
            control={form.control}
            render={({ field, fieldState }) => (
              <SelectField
                label="State"
                error={fieldState.error?.message}
                value={stateIso}
                onChange={(e) => {
                  const iso = e.target.value;
                  setStateIso(iso);
                  const name = states.find((s) => s.isoCode === iso)?.name ?? "";
                  field.onChange(name); // store the real name, matching z.enum(NIGERIAN_STATES)
                }}
              >
                <option value="">Select state</option>
                {states.map((s) => (
                  <option key={s.isoCode} value={s.isoCode}>
                    {s.name}
                  </option>
                ))}
              </SelectField>
            )}
          />

          <Controller
            name="city"
            control={form.control}
            render={({ field, fieldState }) =>
              cities.length > 0 ? (
                <SelectField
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
                </SelectField>
              ) : (
                <Field label="City" error={fieldState.error?.message}>
                  <input
                    {...field}
                    disabled={!stateIso}
                    placeholder="e.g. Ikeja"
                    className="w-full bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground disabled:opacity-50"
                  />
                </Field>
              )
            }
          />

          <Controller
            name="postalCode"
            control={form.control}
            render={({ field, fieldState }) => (
              <Field
                label="Postal code (optional)"
                error={fieldState.error?.message}
              >
                <input
                  {...field}
                  placeholder="100001"
                  className="w-full bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground"
                />
              </Field>
            )}
          />
        </div>

        {/* phone */}
        <Controller
          name="phoneNumber"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field
              label="Phone"
              error={fieldState.error?.message}
              icon={<CircleHelp className="size-4" />}
            >
              <input
                {...field}
                placeholder="+234 800 000 0000"
                className="w-full bg-transparent border-none outline-none text-sm text-foreground placeholder:text-muted-foreground"
              />
            </Field>
          )}
        />

        {/* save checkbox */}
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            className="w-4 h-4 rounded accent-foreground cursor-pointer"
          />
          <span className="text-sm">Save this information for next time</span>
        </label>
      </section>

      <Button type="submit" className="w-full h-11">
        Continue to payment
      </Button>
    </form>
  );
}