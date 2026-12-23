import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { Product } from "@/lib/products";
import { ProductMedia } from "./ProductMedia";

export function ProductCard({ product, index }: { product: Product; index: number }) {
  return (
    <Link
      href={`/shop/${product.slug}`}
      className="group relative flex flex-col overflow-hidden rounded-[28px] border border-white/10 bg-zinc-900/50 transition-[transform,border-color] duration-500 hover:-translate-y-1 hover:border-accent/50"
    >
      <div className="relative flex items-center justify-between px-6 pt-5 text-[11px] uppercase tracking-[0.3em] text-zinc-500">
        <span>{String(index + 1).padStart(2, "0")}</span>
        {product.rating.average !== null && (
          <span>
            ★ {product.rating.average.toFixed(1)} · {product.rating.count}
          </span>
        )}
      </div>

      <ProductMedia
        name={product.name}
        photo={product.photo}
        colors={{ upper: product.upperColor, accent: product.accentColor, sole: product.soleColor }}
        className="h-64 w-full"
      />

      <div className="flex flex-1 flex-col gap-2 border-t border-white/5 p-6">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="font-display text-xl font-semibold tracking-tight">{product.name}</h3>
          <span className="font-medium text-accent">{formatPrice(product.priceCents)}</span>
        </div>
        <p className="text-sm text-zinc-400">{product.tagline}</p>
        <p className="mt-2 text-xs uppercase tracking-[0.2em] text-zinc-600">
          Sizes {product.sizes[0]}–{product.sizes[product.sizes.length - 1]}
        </p>
      </div>
    </Link>
  );
}
