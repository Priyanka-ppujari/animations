"use client";

import Link from "next/link";
import { useCart } from "@/components/cart/CartProvider";
import { AccountLink } from "@/components/auth/AccountLink";

export function SiteHeader() {
  const { count } = useCart();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/5 bg-zinc-950/60 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-8">
        <Link href="/" className="font-display text-base font-bold tracking-tight">
          SOLE<span className="text-accent">VERSE</span>
        </Link>

        <div className="flex items-center gap-4 text-xs font-medium text-zinc-300 sm:gap-6 sm:text-sm">
          <Link href="/shop" className="transition-colors hover:text-white">
            Shop
          </Link>
          <Link href="/about" className="transition-colors hover:text-white">
            About
          </Link>
          <AccountLink />
          <Link href="/cart" className="flex items-center gap-2 transition-colors hover:text-white">
            Bag
            <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1.5 text-xs font-bold text-zinc-950">
              {count}
            </span>
          </Link>
        </div>
      </nav>
    </header>
  );
}
