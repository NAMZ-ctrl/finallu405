"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Shirt,
  Receipt,
  Users,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { useState } from "react";

const adminLinks = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Shirt },
  { label: "Orders", href: "/admin/orders", icon: Receipt },
  { label: "Users", href: "/admin/users", icon: Users },
];

export default function AdminSidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`shrink-0 bg-muted/40 border-r border-border flex flex-col py-4 transition-[width] duration-200
        ${collapsed ? "w-16" : "w-56"}`}
    >
      {/* logo */}
      <div
        className={`flex items-center gap-2.5 pb-4 mb-3 border-b border-border
          ${collapsed ? "px-2 justify-center" : "px-4"}`}
      >
        <div className="w-7 h-7 shrink-0 rounded-md bg-foreground text-background flex items-center justify-center text-xs font-bold">
          C
        </div>
        {!collapsed && (
          <div className="overflow-hidden whitespace-nowrap">
            <p className="text-sm font-semibold leading-none">Clapped</p>
            <p className="text-[10px] text-muted-foreground mt-0.5">Admin panel</p>
          </div>
        )}
      </div>

      {/* nav links */}
      <nav className="flex flex-col gap-0.5 px-2 flex-1">
        {adminLinks.map(({ label, href, icon: Icon }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              title={collapsed ? label : undefined}
              className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium transition-colors
                ${collapsed ? "justify-center px-2" : ""}
                ${isActive
                  ? "bg-background text-foreground"
                  : "text-muted-foreground hover:bg-background/60 hover:text-foreground"
                }`}
            >
              <Icon className="size-4 shrink-0" />
              {!collapsed && <span className="overflow-hidden whitespace-nowrap">{label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* collapse toggle */}
      <div className={`px-2 pt-3 border-t border-border ${collapsed ? "flex justify-center" : ""}`}>
        <button
          type="button"
          onClick={() => setCollapsed((prev) => !prev)}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={`flex items-center gap-2.5 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground
            hover:bg-background/60 hover:text-foreground transition-colors
            ${collapsed ? "justify-center px-2" : "w-full"}`}
        >
          {collapsed ? (
            <ChevronRight className="size-4 shrink-0" />
          ) : (
            <>
              <ChevronLeft className="size-4 shrink-0" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}