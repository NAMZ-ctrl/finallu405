'use client';

import type { NavLink } from "@/types/store";
import { usePathname } from "next/navigation";
import Link from "next/link";

export default function Nav(props: { nav: NavLink; color?: string }) {
  const pathname = usePathname();
  const isActive = pathname === props.nav.path;
 // get the navigation
  return (
    <Link
      href={props.nav.path}
      className={`group relative py-1 text-[13px] font-medium tracking-wide uppercase transition-colors duration-200
        ${isActive ? "text-red-500" : `${props.color || "text-white"} hover:text-red-500`}`}
    >
      {props.nav.route}
      <span
        className={`absolute left-0 -bottom-0.5 h-[1.5px] w-full origin-center bg-current transition-transform duration-300 ease-out
          ${isActive ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`}
      />
    </Link>
  );
}