"use client";

import { Bell, Search, ExternalLink, LogOut } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { signOutUser } from "@/actions/user.action";

const titleMap: Record<string, string> = {
  "/admin": "Overview",
  "/admin/products": "Products",
  "/admin/orders": "Orders",
  "/admin/users": "Users",
};

export default function AdminTopbar({ adminInitial }: { adminInitial: string }) {
  const pathname = usePathname();
  const title = titleMap[pathname] ?? "Admin";

  return (
    <header className="flex items-center justify-between px-6 py-3.5 border-b border-border">
      <div>
        <h1 className="text-base font-semibold leading-none">{title}</h1>
        <p className="text-[11px] text-muted-foreground mt-1">Admin / {title}</p>
      </div>

      <div className="flex items-center gap-3">
        {/* View Store — hidden on mobile, moved into the avatar dropdown there */}
        <Link
          href="/collections/all-products"
          target="_blank"
          className="hidden sm:flex items-center gap-1.5 border border-border rounded-md px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
        >
          View Store
          <ExternalLink className="size-3" />
        </Link>

        <div className="hidden sm:flex items-center gap-2 border border-border rounded-md px-2.5 py-1.5 text-xs text-muted-foreground w-40">
          <Search className="size-3.5" />
          Search...
        </div>

        <button className="relative w-8 h-8 rounded-md border border-border flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors">
          <Bell className="size-4" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-destructive" />
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="w-7 h-7 rounded-full bg-foreground text-background text-[11px] font-semibold flex items-center justify-center hover:opacity-80 transition-opacity">
              {adminInitial}
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {/* only visible in the menu on mobile — desktop already has the standalone link */}
            <DropdownMenuItem asChild className="sm:hidden">
              <Link href="/collections/all-products" target="_blank" className="flex items-center gap-2">
                <ExternalLink className="size-3.5" />
                View Store
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator className="sm:hidden" />
            <DropdownMenuItem
              onClick={() => signOutUser()}
              className="flex items-center gap-2 text-destructive focus:text-destructive"
            >
              <LogOut className="size-3.5" />
              Sign out
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}