"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type SyntheticEvent } from "react";
import { formatPrice } from "@/lib/format";
import { useCart } from "./CartProvider";

export function CheckoutPanel() {
  const { items, subtotalCents, updateQuantity, removeItem, clear } = useCart();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="mt-12 rounded-3xl border border-white/10 p-10 text-center">
        <p className="text-zinc-300">Your bag is empty.</p>
        <Link href="/shop" className="mt-4 inline-block text-accent underline underline-offset-4">
          Browse the collection
        </Link>
      </div>
    );
  }

  async function handleSubmit(event: SyntheticEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.get("customerName"),
          email: form.get("email"),
          address: form.get("address"),
          items: items.map(({ slug, size, quantity }) => ({ slug, size, quantity })),
        }),
      });
      const data = (await response.json()) as { id?: string; error?: string; details?: string[] };

      if (!response.ok || !data.id) {
        setError(data.details?.join(", ") ?? data.error ?? "Could not place your order");
        return;
      }
      clear();
      router.push(`/order/${data.id}`);
    } catch {
      setError("Network error, please try again");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_380px]">
      <ul className="flex flex-col divide-y divide-white/10 rounded-3xl border border-white/10">
        {items.map((item) => (
          <li key={`${item.slug}-${item.size}`} className="flex flex-wrap items-center gap-x-5 gap-y-4 p-5">
            <span
              className="h-14 w-20 shrink-0 rounded-2xl"
              style={{ background: `radial-gradient(circle, ${item.color}, transparent 75%)` }}
            />
            <div className="flex min-w-[10rem] flex-1 flex-col gap-1">
              <p className="font-semibold">{item.name}</p>
              <p className="text-sm text-zinc-400">
                Size {item.size} · {formatPrice(item.priceCents)}
              </p>
            </div>
            <input
              type="number"
              min={1}
              max={10}
              value={item.quantity}
              aria-label={`Quantity for ${item.name}`}
              onChange={(event) =>
                updateQuantity(item.slug, item.size, Math.min(10, Math.max(0, Number(event.target.value))))
              }
              className="h-10 w-16 rounded-xl border border-white/15 bg-zinc-900 px-2 text-center"
            />
            <button
              type="button"
              onClick={() => removeItem(item.slug, item.size)}
              className="text-sm text-zinc-500 hover:text-red-400"
            >
              Remove
            </button>
          </li>
        ))}
      </ul>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4 rounded-3xl border border-white/10 bg-zinc-900/60 p-6">
        <h2 className="text-xl font-semibold">Checkout</h2>

        <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
          Full name
          <input name="customerName" required minLength={2} className="h-11 rounded-xl border border-white/15 bg-zinc-950 px-3 text-white outline-none focus:border-accent" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
          Email
          <input name="email" type="email" required className="h-11 rounded-xl border border-white/15 bg-zinc-950 px-3 text-white outline-none focus:border-accent" />
        </label>
        <label className="flex flex-col gap-1.5 text-sm text-zinc-300">
          Shipping address
          <textarea name="address" required minLength={8} rows={3} className="rounded-xl border border-white/15 bg-zinc-950 px-3 py-2 text-white outline-none focus:border-accent" />
        </label>

        <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-4">
          <span className="text-zinc-400">Subtotal</span>
          <span className="text-xl font-semibold">{formatPrice(subtotalCents)}</span>
        </div>

        {error && <p className="text-sm text-red-400">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="h-12 rounded-full bg-accent font-semibold text-zinc-950 transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {submitting ? "Placing order…" : "Place order"}
        </button>
        <p className="text-xs text-zinc-500">Prices are re-checked on the server when you place the order.</p>
      </form>
    </div>
  );
}
