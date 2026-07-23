// app/order/[id]/page.tsx
import { getOrderByAccessToken } from "@/actions/order.action";
import { OrderPrice } from "@/components/admin/order-price";
import Image from "next/image";
import Link from "next/link";
import { Tag, PackageX } from "lucide-react";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-yellow-500/15 text-yellow-600 border-yellow-500/30",
  PROCESSING: "bg-blue-500/15 text-blue-600 border-blue-500/30",
  DELIVERED: "bg-green-500/15 text-green-600 border-green-500/30",
  CANCELLED: "bg-red-500/15 text-red-600 border-red-500/30",
};
const DEFAULT_STATUS_STYLE = "bg-muted text-muted-foreground border-muted";

// Order the four real statuses appear in, for the tracker below.
// CANCELLED is handled separately since it isn't a step on the happy path.
const STEPS = ["PENDING", "PROCESSING", "DELIVERED"] as const;

export default async function OrderTrackingPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}) {
  const { id } = await params;
  const { token } = await searchParams;

  // No admin gate here — this page is reached via the emailed/redirected
  // link, so the access token in the URL *is* the auth. No token, no order.
  const order = token ? await getOrderByAccessToken(id, token) : null;

  if (!order) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-4 text-center px-4">
        <PackageX className="size-10 text-muted-foreground" />
        <div>
          <h1 className="text-lg font-semibold">We can't find that order</h1>
          <p className="text-sm text-muted-foreground mt-1">
            The link may be incomplete or the order may not exist.
          </p>
        </div>
        <Link
          href="/collections/all-products"
          className="text-sm underline underline-offset-4 hover:opacity-70 transition-opacity"
        >
          Continue shopping
        </Link>
      </div>
    );
  }

  const shippingAddress = order.shippingAddress as {
    firstName?: string;
    lastName?: string;
    fullName?: string;
    address?: string;
    suite?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    phone?: string;
    phoneNumber?: string;
  };

  const customerName =
    shippingAddress?.fullName ??
    [shippingAddress?.firstName, shippingAddress?.lastName]
      .filter(Boolean)
      .join(" ") ??
    "—";

  const hasDiscount =
    !!order.appliedCodeLabel &&
    (Number(order.discountAmount) > 0 || Number(order.shippingPrice) === 0);

  const currentStepIndex = STEPS.indexOf(order.status as (typeof STEPS)[number]);

  return (
    <div className="p-6 grid gap-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-semibold">
          Order #{order.id.slice(0, 8).toUpperCase()}
        </h1>
        <p className="text-sm text-muted-foreground">
          Placed{" "}
          {order.createdAt.toLocaleString("en-GB", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </p>
      </div>

      {/* status tracker — only shown on the happy path; cancelled orders
          get a plain badge instead since they've left that path entirely */}
      {order.status === "CANCELLED" ? (
        <div className="border rounded-lg p-4">
          <span
            className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${STATUS_STYLES.CANCELLED}`}
          >
            Cancelled
          </span>
        </div>
      ) : (
        <div className="border rounded-lg p-5">
          <div className="flex items-center">
            {STEPS.map((step, i) => (
              <div key={step} className="flex items-center flex-1 last:flex-none">
                <div className="flex flex-col items-center gap-2">
                  <div
                    className={`size-3 rounded-full ${
                      i <= currentStepIndex ? "bg-foreground" : "bg-muted"
                    }`}
                  />
                  <span
                    className={`text-xs font-medium capitalize ${
                      i <= currentStepIndex ? "text-foreground" : "text-muted-foreground"
                    }`}
                  >
                    {step.toLowerCase()}
                  </span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={`h-px flex-1 mx-2 mb-5 ${
                      i < currentStepIndex ? "bg-foreground" : "bg-muted"
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {hasDiscount && (
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium bg-green-500/15 text-green-600 border-green-500/30">
            <Tag className="size-3" />
            {order.appliedCodeLabel}
          </span>
        </div>
      )}

      {/* customer + payment */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="border rounded-lg p-4 grid gap-1">
          <h2 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground mb-1">
            Customer
          </h2>
          <p className="text-sm font-medium">{customerName}</p>
          <p className="text-sm text-muted-foreground">{order.guestEmail}</p>
          {(shippingAddress?.phone || shippingAddress?.phoneNumber) && (
            <p className="text-sm text-muted-foreground">
              {shippingAddress?.phone ?? shippingAddress?.phoneNumber}
            </p>
          )}
        </div>
        <div className="border rounded-lg p-4 grid gap-1">
          <h2 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground mb-1">
            Payment
          </h2>
          <p className="text-sm font-medium">
            {order.isPaid ? (
              <span className="text-green-600">Paid</span>
            ) : (
              <span className="text-destructive">Unpaid</span>
            )}
            {order.paidAt &&
              ` · ${order.paidAt.toLocaleDateString("en-GB", {
                dateStyle: "medium",
              })}`}
          </p>
          <p className="text-sm text-muted-foreground">{order.paymentMethod}</p>
        </div>
      </div>

      {/* shipping address */}
      <div className="border rounded-lg p-4 grid gap-1">
        <h2 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground mb-1">
          Shipping Address
        </h2>
        <p className="text-sm font-medium">{customerName}</p>
        <p className="text-sm text-muted-foreground">
          {shippingAddress?.address}
          {shippingAddress?.suite ? `, ${shippingAddress.suite}` : ""}
        </p>
        <p className="text-sm text-muted-foreground">
          {[shippingAddress?.city, shippingAddress?.state, shippingAddress?.postalCode]
            .filter(Boolean)
            .join(", ")}
        </p>
        <p className="text-sm text-muted-foreground">
          {shippingAddress?.country ?? "Nigeria"}
        </p>
      </div>

      {/* items */}
      <div className="border rounded-lg p-4 grid gap-4">
        <h2 className="font-semibold text-xs uppercase tracking-wide text-muted-foreground">
          Items
        </h2>
        <div className="grid gap-4">
          {order.orderItems.map((item) => (
            <div key={item.id} className="flex gap-3 items-center">
              <div className="relative w-14 h-14 rounded-lg overflow-hidden border shrink-0 bg-muted">
                {item.image && (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{item.name}</p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {item.size}
                  {item.color ? ` · ${item.color}` : ""} · Qty {item.qty}
                </p>
              </div>
              <p className="text-sm font-medium shrink-0">
                <OrderPrice amount={Number(item.price) * item.qty} />
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* totals */}
      <div className="border rounded-lg p-4 grid gap-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <OrderPrice amount={Number(order.itemsPrice)} />
        </div>

        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Shipping</span>
          <OrderPrice amount={Number(order.shippingPrice)} />
        </div>

        {Number(order.taxPrice) > 0 && (
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Tax</span>
            <OrderPrice amount={Number(order.taxPrice)} />
          </div>
        )}

        {order.appliedCodeLabel && Number(order.discountAmount) > 0 && (
          <div className="flex justify-between text-sm text-green-600">
            <span className="flex items-center gap-1.5">
              <Tag className="size-3.5" />
              Discount ({order.appliedCodeLabel})
            </span>
            <span>
              -<OrderPrice amount={Number(order.discountAmount)} />
            </span>
          </div>
        )}

        {order.appliedCodeLabel &&
          Number(order.discountAmount) === 0 &&
          Number(order.shippingPrice) === 0 && (
            <div className="flex justify-between text-sm text-green-600">
              <span className="flex items-center gap-1.5">
                <Tag className="size-3.5" />
                Free shipping ({order.appliedCodeLabel})
              </span>
              <span>—</span>
            </div>
          )}

        <div className="flex justify-between font-semibold text-base pt-2 border-t">
          <span>Total</span>
          <OrderPrice amount={Number(order.totalPrice)} />
        </div>
      </div>

      <Link
        href="/collections/all-products"
        className="text-sm text-muted-foreground hover:text-foreground underline underline-offset-4 transition-colors w-fit"
      >
        Continue shopping
      </Link>
    </div>
  );
}