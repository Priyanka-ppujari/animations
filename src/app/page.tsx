import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { Hero } from "@/components/home/Hero";
import { Marquee } from "@/components/home/Marquee";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import { ProductCard } from "@/components/ProductCard";
import { RevealText } from "@/components/ui/RevealText";
import { MagneticLink } from "@/components/ui/MagneticLink";
import { getCatalogueStats, getLatestReviews, listProducts, type Product } from "@/lib/products";

// Collection tiles link to /shop with a query string. The shop filter that reads it is built in Phase 2.
const COLLECTIONS = [
  { number: "01", slug: "men", label: "Men", tone: "bg-primary text-white" },
  { number: "02", slug: "women", label: "Women", tone: "bg-secondary text-white" },
  { number: "03", slug: "running", label: "Running", tone: "bg-accent text-primary" },
  { number: "04", slug: "training", label: "Training", tone: "bg-white text-primary" },
  { number: "05", slug: "lifestyle", label: "Lifestyle", tone: "bg-white text-primary" },
  { number: "06", slug: "casual", label: "Casual", tone: "bg-accent text-primary" },
];

const PILLARS = [
  {
    number: "01",
    title: "Foam with a spine",
    body: "A carbon-infused plate sits between two foam layers. It stores energy on push-off without the stiffness of a race shoe.",
  },
  {
    number: "02",
    title: "Knit that breathes",
    body: "Engineered knit places structure where your foot needs it and openness everywhere else. Lighter, cooler, no seams to rub.",
  },
  {
    number: "03",
    title: "Grip by terrain",
    body: "Outsoles are mapped to surface. Road shoes stay quiet on tarmac, trail shoes bite into mud and wet rock.",
  },
];

export default function HomePage() {
  return (
    <>
      <Hero />
      <Marquee />

      <section className="bg-paper text-primary">
        <div className="mx-auto max-w-6xl px-4 py-28 sm:px-8">
          <SectionHeading eyebrow="Collections" title="Shop by purpose" />

          <div className="mt-14 grid grid-cols-2 gap-4 md:grid-cols-3">
            {COLLECTIONS.map((collection) => (
              <Link
                key={collection.slug}
                href={`/shop?collection=${collection.slug}`}
                className={`group flex aspect-[4/3] flex-col justify-between rounded-[28px] p-6 transition-transform duration-500 hover:-translate-y-1 sm:p-8 ${collection.tone}`}
              >
                <span className="text-[11px] uppercase tracking-[0.3em] opacity-70">{collection.number}</span>
                <span className="flex items-end justify-between gap-4 font-display text-2xl font-bold uppercase tracking-tight sm:text-4xl">
                  {collection.label}
                  <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                    →
                  </span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <Suspense fallback={<div className="h-24" />}>
        <StatsStrip />
      </Suspense>

      <section className="mx-auto max-w-6xl px-4 py-28 sm:px-8">
        <SectionHeading
          eyebrow="New arrivals"
          title="Just landed"
          action={<ShopAllLink />}
        />
        <Suspense fallback={<ProductGridFallback />}>
          <NewArrivals />
        </Suspense>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-28 sm:px-8">
        <SectionHeading
          eyebrow="Best sellers"
          title="Most reviewed"
          action={<ShopAllLink />}
        />
        <Suspense fallback={<ProductGridFallback />}>
          <BestSellers />
        </Suspense>
      </section>

      <section className="bg-paper text-primary">
        <div className="mx-auto grid max-w-6xl gap-16 px-4 py-28 sm:px-8 lg:grid-cols-[1fr_1.4fr]">
          <div className="lg:sticky lg:top-32 lg:self-start">
            <p className="text-[11px] uppercase tracking-[0.35em] text-primary/60">Brand story</p>
            <RevealText
              text="Three decisions behind every pair"
              className="mt-3 font-display text-3xl font-bold uppercase leading-tight tracking-tight sm:text-5xl"
            />
          </div>

          <div className="flex flex-col divide-y divide-primary/15">
            {PILLARS.map((pillar) => (
              <article key={pillar.number} className="group flex gap-6 py-10 first:pt-0 last:pb-0">
                <span className="font-display text-sm text-primary/40 transition-colors group-hover:text-primary">
                  {pillar.number}
                </span>
                <div className="flex flex-col gap-3">
                  <h3 className="font-display text-2xl font-semibold tracking-tight">{pillar.title}</h3>
                  <p className="max-w-xl leading-relaxed text-primary/70">{pillar.body}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Suspense fallback={<div className="h-64" />}>
        <ReviewsSection />
      </Suspense>

      <section className="bg-paper text-primary">
        <div className="mx-auto max-w-6xl px-4 pb-28 sm:px-8">
          <div className="relative overflow-hidden rounded-[32px] bg-accent px-8 py-16 text-primary sm:px-16">
            <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border-[40px] border-primary/10" />
            <div className="relative flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
              <RevealText
                text="Find your pair in the lab"
                className="max-w-2xl font-display text-4xl font-bold uppercase leading-none tracking-tight sm:text-6xl"
              />
              <MagneticLink
                href="/shop"
                className="inline-flex h-14 shrink-0 items-center rounded-full bg-primary px-8 text-sm font-semibold text-white"
              >
                Shop now
              </MagneticLink>
            </div>
          </div>

          <div className="mt-20 grid gap-10 lg:grid-cols-2 lg:items-end">
            <div className="flex flex-col gap-4">
              <p className="text-[11px] uppercase tracking-[0.35em] text-primary/60">Newsletter</p>
              <RevealText
                text="Early access to every drop"
                className="font-display text-3xl font-bold uppercase leading-tight tracking-tight sm:text-5xl"
              />
            </div>
            <NewsletterForm tone="light" />
          </div>
        </div>
      </section>
    </>
  );
}

function SectionHeading({ eyebrow, title, action }: { eyebrow: string; title: string; action?: ReactNode }) {
  return (
    <div className="mb-14 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="text-[11px] uppercase tracking-[0.35em] text-accent">{eyebrow}</p>
        <RevealText
          text={title}
          className="mt-3 font-display text-4xl font-bold uppercase leading-none tracking-tight sm:text-6xl"
        />
      </div>
      {action}
    </div>
  );
}

function ShopAllLink() {
  return (
    <Link href="/shop" className="text-sm font-medium text-zinc-300 underline-offset-4 hover:text-white hover:underline">
      View the full collection →
    </Link>
  );
}

function ProductGridFallback() {
  return (
    <div className="grid gap-6 sm:grid-cols-3">
      <div className="h-96 rounded-[28px] bg-secondary" />
    </div>
  );
}

function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid gap-6 sm:grid-cols-3">
      {products.map((product, index) => (
        <ProductCard key={product.slug} product={product} index={index} />
      ))}
    </div>
  );
}

async function NewArrivals() {
  // Products have no created date yet, so the highest ids are treated as the newest.
  await connection();
  const products = listProducts().slice(-3).reverse();
  return <ProductGrid products={products} />;
}

async function BestSellers() {
  // Orders are not recorded yet, so popularity is measured by review count, then rating.
  await connection();
  const products = listProducts()
    .sort((a, b) => b.rating.count - a.rating.count || (b.rating.average ?? 0) - (a.rating.average ?? 0))
    .slice(0, 3);
  return <ProductGrid products={products} />;
}

async function StatsStrip() {
  await connection();
  const stats = getCatalogueStats();

  const items = [
    { label: "Models", value: stats.products },
    { label: "Verified reviews", value: stats.reviews },
    { label: "Average rating", value: stats.averageRating ? `${stats.averageRating} / 5` : "—" },
    { label: "Days to return", value: "30" },
  ];

  return (
    <section className="mx-auto grid max-w-6xl grid-cols-2 gap-px overflow-hidden px-4 sm:px-8 lg:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="flex flex-col gap-2 border-b border-white/10 py-10 pr-6">
          <span className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{item.value}</span>
          <span className="text-xs uppercase tracking-[0.25em] text-zinc-500">{item.label}</span>
        </div>
      ))}
    </section>
  );
}

async function ReviewsSection() {
  await connection();
  const reviews = getLatestReviews(3);

  return (
    <section className="mx-auto max-w-6xl px-4 py-28 sm:px-8">
      <p className="text-[11px] uppercase tracking-[0.35em] text-accent">Reviews</p>
      <RevealText
        text="Worn, tested, talked about"
        className="mt-3 font-display text-4xl font-bold uppercase leading-none tracking-tight sm:text-6xl"
      />

      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {reviews.map((review) => (
          <figure key={review.id} className="flex flex-col justify-between gap-8 rounded-[28px] border border-white/10 bg-secondary/50 p-8">
            <div className="flex flex-col gap-4">
              <span className="text-accent" aria-label={`${review.rating} out of 5`}>
                {"★".repeat(review.rating)}
                <span className="text-zinc-700">{"★".repeat(5 - review.rating)}</span>
              </span>
              <blockquote className="font-display text-lg font-semibold leading-snug tracking-tight">
                &ldquo;{review.title}&rdquo;
              </blockquote>
              <p className="text-sm leading-relaxed text-zinc-400">{review.body}</p>
            </div>
            <figcaption className="flex items-center justify-between text-xs uppercase tracking-[0.2em] text-zinc-500">
              <span>{review.author}</span>
              <Link href={`/shop/${review.productSlug}`} className="text-zinc-300 hover:text-accent">
                {review.productName}
              </Link>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
