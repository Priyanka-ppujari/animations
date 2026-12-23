import { Suspense } from "react";
import { connection } from "next/server";
import { ProductCard } from "@/components/ProductCard";
import { listProducts } from "@/lib/products";

export const metadata = { title: "Shop" };

export default function ShopPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 pb-24 pt-32 sm:px-8">
      <p className="text-[11px] uppercase tracking-[0.35em] text-accent">Collection</p>
      <h1 className="mt-3 font-display text-5xl font-bold uppercase tracking-tight sm:text-7xl">All footwear</h1>

      <Suspense fallback={<div className="mt-12 h-80 rounded-3xl bg-zinc-900" />}>
        <ProductGrid />
      </Suspense>
    </section>
  );
}

async function ProductGrid() {
  await connection();
  const products = listProducts();

  return (
    <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {products.map((product, index) => (
        <ProductCard key={product.slug} product={product} index={index} />
      ))}
    </div>
  );
}
