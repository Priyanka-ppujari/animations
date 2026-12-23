"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

// Routes that bring their own header, footer and effects instead of the store's.
const STANDALONE_ROUTES = ["/kage"];

// Renders the store's shared chrome everywhere except standalone routes.
export function StoreChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const standalone = STANDALONE_ROUTES.some((route) => pathname === route || pathname?.startsWith(`${route}/`));
  return standalone ? null : <>{children}</>;
}
