"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Bell, AlertTriangle, ShoppingBag } from "lucide-react";
import { getAdminNotifications } from "@/actions/admin-notifications.action";
import { formatCurrency } from "@/libs/helper";

interface Notifications {
  newOrders: { id: string; guestEmail: string; totalPrice: number; createdAt: Date }[];
  lowStock: { id: number; productId: string; productName: string; size: string; color: string | null; quantity: number }[];
  count: number;
}

export default function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [data, setData] = useState<Notifications>({ newOrders: [], lowStock: [], count: 0 });

  useEffect(() => {
    getAdminNotifications().then(setData);
    // poll every 60s so the badge stays reasonably fresh without being heavy
    const interval = setInterval(() => {
      getAdminNotifications().then(setData);
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const el = document.getElementById("notification-bell-container");
      if (el && !el.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div id="notification-bell-container" className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative w-8 h-8 rounded-md border border-border flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors"
      >
        <Bell className="size-4" />
        {data.count > 0 && (
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-destructive" />
        )}
      </button>

      {open && (
        <div className="absolute top-full mt-2 right-0 w-80 bg-background border border-border rounded-lg shadow-lg py-2 max-h-96 overflow-y-auto z-50">
          {data.count === 0 && (
            <p className="text-xs text-muted-foreground px-3 py-4 text-center">
              You're all caught up
            </p>
          )}

          {data.newOrders.length > 0 && (
            <div className="mb-1">
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold px-3 py-1.5">
                New orders
              </p>
              {data.newOrders.map((order) => (
                <button
                  key={order.id}
                  onClick={() => {
                    router.push(`/admin/orders/${order.id}`);
                    setOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-muted transition-colors text-left"
                >
                  <ShoppingBag className="size-3.5 text-green-600 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{order.guestEmail}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {formatCurrency(order.totalPrice)} ·{" "}
                      {new Date(order.createdAt).toLocaleTimeString(undefined, {
                        hour: "numeric",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {data.lowStock.length > 0 && (
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold px-3 py-1.5">
                Low stock
              </p>
              {data.lowStock.map((variant) => (
                <button
                  key={variant.id}
                  onClick={() => {
                    router.push(`/admin/products/${variant.productId}`);
                    setOpen(false);
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 hover:bg-muted transition-colors text-left"
                >
                  <AlertTriangle className="size-3.5 text-orange-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium truncate">{variant.productName}</p>
                    <p className="text-[10px] text-muted-foreground">
                      {variant.size}
                      {variant.color ? ` · ${variant.color}` : ""} · {variant.quantity} left
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}