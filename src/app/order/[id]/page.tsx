import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { formatPrice } from "@/lib/format";
import { getOrder } from "@/lib/orders";

export const metadata = { title: "Order confirmed" };

// Blocking route: the page waits for the lookup, so a missing order returns a real 404.
export const instant = false;

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const order = getOrder(id);
  if (!order) notFound();

  return (
    <section className="mx-auto max-w-2xl px-4 pb-24 pt-32 sm:px-8">
      <p className="text-xs uppercase tracking-[0.3em] text-accent">Order {order.status}</p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">Thanks, {order.customerName}.</h1>
      <p className="mt-3 text-zinc-400">
        A confirmation will go to {order.email}. Shipping to {order.address}.
      </p>

      <ul className="mt-10 divide-y divide-white/10 rounded-3xl border border-white/10">
        {order.items.map((item) => (
          <li key={`${item.slug}-${item.size}`} className="flex justify-between gap-4 p-5">
            <span>
              {item.name} · Size {item.size} × {item.quantity}
            </span>
            <span>{formatPrice(item.unitPriceCents * item.quantity)}</span>
          </li>
        ))}
        <li className="flex justify-between p-5 font-semibold">
          <span>Total</span>
          <span>{formatPrice(order.totalCents)}</span>
        </li>
      </ul>

      <p className="mt-6 text-xs text-zinc-500">Order reference: {order.id}</p>
      <Link href="/shop" className="mt-8 inline-block text-accent underline underline-offset-4">
        Keep shopping
      </Link>
    </section>
  );
}
