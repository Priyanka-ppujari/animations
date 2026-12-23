import Link from "next/link";
import { NewsletterForm } from "./NewsletterForm";

export function SiteFooter() {
  return (
    <footer className="border-t border-white/5 bg-zinc-950">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:grid-cols-2 sm:px-8">
        <div className="flex flex-col gap-4">
          <p className="text-lg font-black tracking-tight">
            SOLE<span className="text-accent">VERSE</span>
          </p>
          <p className="max-w-sm text-sm text-zinc-400">
            Move different. Move forward. Sign up for early access to drops and private fittings.
          </p>
          <NewsletterForm />
        </div>
        <div className="flex flex-col gap-2 text-sm text-zinc-400 sm:items-end">
          <Link href="/shop" className="hover:text-white">
            Shop all
          </Link>
          <Link href="/cart" className="hover:text-white">
            Your bag
          </Link>
          <p className="mt-auto pt-6 text-xs text-zinc-600">© SOLEVERSE</p>
        </div>
      </div>
    </footer>
  );
}
