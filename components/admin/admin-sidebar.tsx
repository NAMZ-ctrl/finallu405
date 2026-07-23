"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Shirt,
  Receipt,
  Users,
  Sparkles,
  TicketPercent,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";

const adminLinks = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Shirt },
  { label: "Orders", href: "/admin/orders", icon: Receipt },
  { label: "Drops", href: "/admin/drops", icon: Sparkles },
  { label: "account", href: "/admin/account", icon: Users },
  { label: "discounts", href: "/admin/discounts", icon: TicketPercent}
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  if (collapsed) {
    return (
      <aside className="w-10 shrink-0 bg-muted/40 border-r border-border flex flex-col items-center py-4">
        <button
          type="button"
          onClick={() => setCollapsed(false)}
          title="Expand sidebar"
          className="w-7 h-7 rounded-md flex items-center justify-center text-muted-foreground hover:bg-background hover:text-foreground transition-colors"
        >
          <ChevronRight className="size-4" />
        </button>
      </aside>
    );
  }

  return (
    <aside className="w-56 shrink-0 bg-muted/40 border-r border-border flex flex-col py-4 transition-[width] duration-200">
      <div className="flex items-center justify-between gap-2 px-4 pb-4 mb-3 border-b border-border">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 shrink-0 rounded-md bg-foreground text-background flex items-center justify-center text-xs font-bold">
            405
          </div>
          <div className="overflow-hidden whitespace-nowrap">
            <p className="text-sm font-semibold leading-none">405</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Admin panel</p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setCollapsed(true)}
          title="Collapse sidebar"
          className="w-6 h-6 shrink-0 rounded-md flex items-center justify-center text-muted-foreground hover:bg-background hover:text-foreground transition-colors"
        >
          <ChevronLeft className="size-4" />
        </button>
      </div>

      <nav className="flex flex-col gap-0.5 px-2 flex-1">
        {adminLinks.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors
                ${isActive
                  ? "bg-background text-foreground"
                  : "text-muted-foreground hover:bg-background/60 hover:text-foreground"
                }`}
            >
              <Icon className="size-4 shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}