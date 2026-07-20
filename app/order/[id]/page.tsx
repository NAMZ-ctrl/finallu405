import { prisma } from "@/db/db";
import { notFound } from "next/navigation";
import Image from "next/image";
import { CheckCircle2, Circle, XCircle, Truck, Package } from "lucide-react";

interface OrderIdPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ token?: string }>;
}

const STATUS_STEPS = ["PENDING", "PROCESSING", "DELIVERED"] as const;

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Order Placed",
  PROCESSING: "Processing",
  DELIVERED: "Delivered",
};

const STATUS_ICONS = {
  PENDING: Package,
  PROCESSING: Truck,
  DELIVERED: CheckCircle2,
} as const;

// Deterministic "barcode" generated from the order id — no libraries,
// just a visual echo of the tracking-number motif on real shipping labels.
function Barcode({ seed }: { seed: string }) {
  const bars = Array.from(seed).map((ch, i) => {
    const code = ch.charCodeAt(0);
    const width = 2 + (code % 4); // 2–5px
    const tall = code % 5 !== 0; // occasional short bar for rhythm
    return { width, tall, key: `${ch}-${i}` };
  });

  return (
    <div className="flex items-end gap-[2px] h-10" aria-hidden="true">
      {bars.map((bar) => (
        <div
          key={bar.key}
          className="bg-[#1A1A18]"
          style={{ width: bar.width, height: bar.tall ? "100%" : "60%" }}
        />
      ))}
    </div>
  );
}

export default async function OrderIdPage({
  params,
  searchParams,
}: OrderIdPageProps) {
  const { id } = await params;
  const { token } = await searchParams;

  if (!token) {
    return notFound();
  }

  const order = await prisma.order.findUnique({
    where: { id },
    include: { orderItems: true },
  });

  // Token must match — this is the only "auth" guest orders have.
  // Wrong/missing token = same as order not existing, to avoid leaking
  // whether an order ID is valid.
  if (!order || order.accessToken !== token) {
    return notFound();
  }

  const isCancelled = order.status === "CANCELLED";
  const currentStepIndex = STATUS_STEPS.indexOf(
    order.status as (typeof STATUS_STEPS)[number],
  );

  const shippingAddress = order.shippingAddress as {
    fullName?: string;
    address?: string;
    city?: string;
    state?: string;
    postalCode?: string;
    country?: string;
    phone?: string;
  };

  const trackingCode = order.id.slice(0, 8).toUpperCase();

  return (
    <div className="min-h-screen bg-[#F7F5F0]">
      <div className="max-w-2xl mx-auto px-4 py-10 md:py-16">
        {/* Label header */}
        <div className="bg-white border border-[#1A1A18]/15 rounded-sm shadow-[0_1px_0_rgba(0,0,0,0.03)]">
          <div className="flex items-start justify-between gap-4 px-6 py-6 md:px-8 md:py-8">
            <div className="grid gap-1.5">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#8A8578] uppercase">
                Shipment Manifest
              </p>
              <h1 className="text-2xl md:text-[28px] font-bold tracking-tight text-[#1A1A18]">
                Track your order
              </h1>
              <p className="text-sm text-[#8A8578]">
                Placed{" "}
                {order.createdAt.toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </p>
            </div>
            <div className="grid gap-1 text-right shrink-0">
              <span className="text-[10px] font-semibold tracking-[0.2em] text-[#8A8578] uppercase">
                Tracking No.
              </span>
              <span className="font-mono text-lg font-semibold text-[#1A1A18]">
                {trackingCode}
              </span>
            </div>
          </div>

          {/* Perforation */}
          <div className="relative h-0 border-t border-dashed border-[#1A1A18]/20">
            <div className="absolute -left-[9px] -top-[9px] w-[18px] h-[18px] rounded-full bg-[#F7F5F0] border border-[#1A1A18]/15" />
            <div className="absolute -right-[9px] -top-[9px] w-[18px] h-[18px] rounded-full bg-[#F7F5F0] border border-[#1A1A18]/15" />
          </div>

          <div className="px-6 py-5 md:px-8 flex items-center justify-between gap-4">
            <Barcode seed={order.id} />
            <span className="font-mono text-[11px] text-[#8A8578] tracking-wider">
              {order.id}
            </span>
          </div>
        </div>

        {/* Status */}
        <div className="relative mt-6 bg-white border border-[#1A1A18]/15 rounded-sm px-6 py-8 md:px-8">
          {isCancelled && (
            <div className="absolute top-4 right-4 rotate-[8deg] border-2 border-[#B0362A] text-[#B0362A] rounded-sm px-3 py-1 text-xs font-bold tracking-[0.15em] uppercase select-none">
              Cancelled
            </div>
          )}
          {order.isDelivered && (
            <div className="absolute top-4 right-4 rotate-[8deg] border-2 border-[#2F6844] text-[#2F6844] rounded-sm px-3 py-1 text-xs font-bold tracking-[0.15em] uppercase select-none">
              Delivered
            </div>
          )}

          {!order.isPaid ? (
            <div className="flex items-center gap-2.5 text-[#8A6D1F] font-medium text-sm">
              <Circle size={16} className="fill-[#8A6D1F]/15" />
              Awaiting payment confirmation
            </div>
          ) : isCancelled ? (
            <div className="flex items-center gap-2.5 text-[#B0362A] font-medium text-sm">
              <XCircle size={16} />
              This order was cancelled
            </div>
          ) : (
            <div className="flex items-start justify-between">
              {STATUS_STEPS.map((step, index) => {
                const isComplete = index <= currentStepIndex;
                const Icon = STATUS_ICONS[step];
                return (
                  <div
                    key={step}
                    className="flex-1 flex flex-col items-center gap-2.5 relative"
                  >
                    {index !== 0 && (
                      <div
                        className={`absolute top-[15px] right-1/2 w-full h-[1.5px] -z-10 ${
                          index <= currentStepIndex
                            ? "bg-[#1A1A18]"
                            : "bg-[#1A1A18]/12"
                        }`}
                      />
                    )}
                    <div
                      className={`flex items-center justify-center w-8 h-8 rounded-full border ${
                        isComplete
                          ? "bg-[#1A1A18] border-[#1A1A18] text-white"
                          : "bg-white border-[#1A1A18]/15 text-[#B7B3A8]"
                      }`}
                    >
                      <Icon size={15} strokeWidth={2.25} />
                    </div>
                    <span
                      className={`text-[11px] font-semibold text-center tracking-wide uppercase ${
                        isComplete ? "text-[#1A1A18]" : "text-[#B7B3A8]"
                      }`}
                    >
                      {STATUS_LABELS[step]}
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          {order.isDelivered && order.deliveredAt && (
            <p className="text-sm text-[#8A8578] text-center mt-6 pt-5 border-t border-dashed border-[#1A1A18]/15">
              Delivered on{" "}
              {order.deliveredAt.toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          )}
        </div>

        {/* Items */}
        <div className="mt-6 bg-white border border-[#1A1A18]/15 rounded-sm px-6 py-6 md:px-8">
          <h2 className="text-[11px] font-semibold tracking-[0.2em] text-[#8A8578] uppercase mb-5">
            Manifest — {order.orderItems.length}{" "}
            {order.orderItems.length === 1 ? "item" : "items"}
          </h2>
          <div className="grid gap-5">
            {order.orderItems.map((item) => (
              <div key={item.id} className="flex gap-4 items-center">
                <div className="relative w-16 h-16 rounded-sm overflow-hidden border border-[#1A1A18]/10 shrink-0">
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                </div>
                <div className="flex-1 grid gap-0.5 min-w-0">
                  <p className="font-medium text-sm text-[#1A1A18] truncate">
                    {item.name}
                  </p>
                  <p className="text-xs text-[#8A8578]">
                    Size: {item.size}
                    {item.color ? ` · Color: ${item.color}` : ""} · Qty:{" "}
                    {item.qty}
                  </p>
                </div>
                <p className="font-mono font-medium text-sm text-[#1A1A18] shrink-0">
                  ₦{(Number(item.price) * item.qty).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Shipping + Totals side by side on desktop */}
        <div className="mt-6 grid md:grid-cols-2 gap-6">
          <div className="bg-white border border-[#1A1A18]/15 rounded-sm px-6 py-6 md:px-8">
            <h2 className="text-[11px] font-semibold tracking-[0.2em] text-[#8A8578] uppercase mb-4">
              Ship To
            </h2>
            <div className="text-sm text-[#1A1A18]/80 grid gap-1 leading-relaxed">
              <p className="font-medium text-[#1A1A18]">
                {shippingAddress?.fullName}
              </p>
              <p>{shippingAddress?.address}</p>
              <p>
                {shippingAddress?.city}, {shippingAddress?.state}{" "}
                {shippingAddress?.postalCode}
              </p>
              <p>{shippingAddress?.country}</p>
              {shippingAddress?.phone && (
                <p className="font-mono text-xs text-[#8A8578] mt-1">
                  {shippingAddress.phone}
                </p>
              )}
            </div>
          </div>

          <div className="bg-white border border-[#1A1A18]/15 rounded-sm px-6 py-6 md:px-8">
            <h2 className="text-[11px] font-semibold tracking-[0.2em] text-[#8A8578] uppercase mb-4">
              Summary
            </h2>
            <div className="grid gap-2 font-mono text-sm">
              <div className="flex justify-between">
                <span className="text-[#8A8578] font-sans">Subtotal</span>
                <span>₦{Number(order.itemsPrice).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8A8578] font-sans">Shipping</span>
                <span>₦{Number(order.shippingPrice).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#8A8578] font-sans">Tax</span>
                <span>₦{Number(order.taxPrice).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-base font-bold pt-3 mt-1 border-t border-dashed border-[#1A1A18]/20">
                <span className="font-sans">Total</span>
                <span>₦{Number(order.totalPrice).toLocaleString()}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}