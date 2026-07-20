import { notFound } from "next/navigation";
import { requireAdmin } from "@/libs/auth-guard";
import { getOrderById } from "@/actions/order.action";
import { Badge } from "@/components/ui/badge";
import { OrderPrice } from "@/components/admin/order-price";
import CurrencySwitcher from "@/components/admin/currency-switcher"; // adjust path if different
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-yellow-500/15 text-yellow-600 border-yellow-500/30",
  PROCESSING: "bg-blue-500/15 text-blue-600 border-blue-500/30",
  DELIVERED: "bg-green-500/15 text-green-600 border-green-500/30",
  CANCELLED: "bg-red-500/15 text-red-600 border-red-500/30",
};
const DEFAULT_STATUS_STYLE = "bg-muted text-muted-foreground border-muted";

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();

  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) return notFound();

  const shippingAddress = order.shippingAddress as {
    fullName?: string;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    phone?: string;
  };

  return (
    <div className="p-6 grid gap-6 max-w-3xl">
      <Link
        href="/admin/orders"
        className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground w-fit"
      >
        <ArrowLeft className="size-4" />
        Back to orders
      </Link>

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">
            Order #{order.id.slice(0, 8).toUpperCase()}
          </h1>
          <p className="text-sm text-muted-foreground">
            Placed{" "}
            {order.createdAt.toLocaleString(undefined, {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <CurrencySwitcher />
          <Badge
            variant="outline"
            className={STATUS_STYLES[order.status] ?? DEFAULT_STATUS_STYLE}
          >
            {order.status}
          </Badge>
        </div>
      </div>

      {/* Customer & payment */}
      <div className="grid sm:grid-cols-2 gap-4">
        <div className="border rounded-lg p-4 grid gap-1">
          <h2 className="font-semibold text-sm uppercase text-muted-foreground">
            Customer
          </h2>
          <p className="text-sm">{order.guestEmail}</p>
        </div>
        <div className="border rounded-lg p-4 grid gap-1">
          <h2 className="font-semibold text-sm uppercase text-muted-foreground">
            Payment
          </h2>
          <p className="text-sm">
            {order.isPaid ? "Paid" : "Unpaid"}
            {order.paidAt &&
              ` on ${order.paidAt.toLocaleDateString(undefined, {
                dateStyle: "medium",
              })}`}
          </p>
          <p className="text-sm text-muted-foreground">
            {order.paymentMethod}
          </p>
        </div>
      </div>

      {/* Shipping address */}
      <div className="border rounded-lg p-4 grid gap-1">
        <h2 className="font-semibold text-sm uppercase text-muted-foreground">
          Shipping Address
        </h2>
        <p className="text-sm">{shippingAddress?.fullName}</p>
        <p className="text-sm">{shippingAddress?.address}</p>
        <p className="text-sm">
          {shippingAddress?.city}, {shippingAddress?.state}{" "}
          {shippingAddress?.postalCode}
        </p>
        <p className="text-sm">{shippingAddress?.country}</p>
        {shippingAddress?.phone && (
          <p className="text-sm">{shippingAddress.phone}</p>
        )}
      </div>

      {/* Items */}
      <div className="border rounded-lg p-4 grid gap-4">
        <h2 className="font-semibold text-sm uppercase text-muted-foreground">
          Items
        </h2>
        <div className="grid gap-3">
          {order.orderItems.map((item) => (
            <div key={item.id} className="flex gap-3 items-center">
              <div className="relative w-14 h-14 rounded-lg overflow-hidden border shrink-0 bg-muted">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                ) : null}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{item.name}</p>
                <p className="text-xs text-muted-foreground">
                  Size: {item.size}
                  {item.color ? ` · Color: ${item.color}` : ""} · Qty:{" "}
                  {item.qty}
                </p>
              </div>
              <p className="text-sm font-medium">
                <OrderPrice amount={Number(item.price) * item.qty} />
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Totals */}
      <div className="border rounded-lg p-4 grid gap-2">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Subtotal</span>
          <OrderPrice amount={Number(order.itemsPrice)} />
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Shipping</span>
          <OrderPrice amount={Number(order.shippingPrice)} />
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">Tax</span>
          <OrderPrice amount={Number(order.taxPrice)} />
        </div>
        <div className="flex justify-between font-semibold text-base pt-2 border-t">
          <span>Total</span>
          <OrderPrice amount={Number(order.totalPrice)} />
        </div>
      </div>
    </div>
  );
}