import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { AddToBag } from "@/components/shop/AddToBag";
import { ProductGallery } from "@/components/shop/ProductGallery";
import { ProductInfoTabs } from "@/components/shop/ProductInfoTabs";
import { RevealText } from "@/components/ui/RevealText";
import { formatPrice } from "@/lib/format";
import { getProductBySlug, getReviews } from "@/lib/products";

// Blocking route: the page waits for the lookup, so an unknown slug returns a real 404.
export const instant = false;

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  await connection();
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();

  const reviews = getReviews(product.id);
  const colors = { upper: product.upperColor, accent: product.accentColor, sole: product.soleColor };

  return (
    <section className="mx-auto max-w-6xl px-4 pb-28 pt-28 sm:px-8">
      <Link href="/shop" className="text-xs uppercase tracking-[0.25em] text-zinc-500 hover:text-white">
        ← All footwear
      </Link>

      <div className="mt-8 grid gap-12 lg:grid-cols-[1.1fr_1fr] lg:items-start">
        <ProductGallery name={product.name} photo={product.photo} colors={colors} />

        <div className="flex flex-col gap-8 lg:sticky lg:top-28">
          <div className="flex flex-col gap-4">
            <p className="text-[11px] uppercase tracking-[0.35em] text-accent">{product.tagline}</p>
            <RevealText
              as="h1"
              text={product.name}
              className="font-display text-5xl font-bold uppercase leading-[0.95] tracking-tight sm:text-7xl"
            />
            <div className="flex items-center gap-4">
              <span className="font-display text-2xl font-semibold">{formatPrice(product.priceCents)}</span>
              {product.rating.average !== null && (
                <span className="text-sm text-zinc-400">
                  ★ {product.rating.average} · {product.rating.count} reviews
                </span>
              )}
            </div>
          </div>

          <p className="leading-relaxed text-zinc-300">{product.description}</p>

          <AddToBag
            product={{
              slug: product.slug,
              name: product.name,
              priceCents: product.priceCents,
              color: product.upperColor,
              sizes: product.sizes,
            }}
          />

          {product.details && (
            <p className="text-xs uppercase tracking-[0.2em] text-zinc-500">
              {product.details.weightG} g · {product.details.dropMm} mm drop · {product.details.materials[0]}
            </p>
          )}
        </div>
      </div>

      {product.details && (
        <div className="mt-24">
          <ProductInfoTabs
            description={product.description}
            details={product.details}
            reviews={reviews}
            rating={product.rating}
          />
        </div>
      )}
    </section>
  );
}
