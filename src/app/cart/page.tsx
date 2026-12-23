import type { Metadata } from "next";
import { CheckoutPanel } from "@/components/cart/CheckoutPanel";

export const metadata: Metadata = { title: "Bag" };

export default function CartPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 pt-32 sm:px-8">
      <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Your bag</h1>
      <CheckoutPanel />
    </section>
  );
}
