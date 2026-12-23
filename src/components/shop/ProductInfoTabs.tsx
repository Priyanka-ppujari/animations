"use client";

import { useState } from "react";
import type { ProductDetails } from "@/lib/seed";
import type { Review } from "@/lib/products";

const TABS = ["Overview", "Specs", "Reviews", "Shipping"] as const;
type Tab = (typeof TABS)[number];

type Props = {
  description: string;
  details: ProductDetails | null;
  reviews: Review[];
  rating: { average: number | null; count: number };
};

export function ProductInfoTabs({ description, details, reviews, rating }: Props) {
  const [tab, setTab] = useState<Tab>("Overview");

  return (
    <div className="flex flex-col gap-8">
      <div role="tablist" className="flex gap-6 overflow-x-auto border-b border-white/10 text-sm">
        {TABS.map((name) => (
          <button
            key={name}
            role="tab"
            type="button"
            aria-selected={tab === name}
            onClick={() => setTab(name)}
            className={`-mb-px whitespace-nowrap border-b-2 pb-3 transition-colors ${
              tab === name ? "border-accent text-white" : "border-transparent text-zinc-500 hover:text-zinc-200"
            }`}
          >
            {name}
            {name === "Reviews" && rating.count > 0 && <span className="ml-2 text-zinc-500">{rating.count}</span>}
          </button>
        ))}
      </div>

      <div role="tabpanel" className="min-h-[220px] leading-relaxed text-zinc-300">
        {tab === "Overview" && (
          <div className="flex flex-col gap-6">
            <p>{description}</p>
            {details && (
              <ul className="grid gap-3 sm:grid-cols-2">
                {details.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-3 rounded-2xl border border-white/10 px-4 py-3 text-sm">
                    <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                    {feature}
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {tab === "Specs" && details && (
          <dl className="divide-y divide-white/10">
            <SpecRow label="Weight (men's US 9)" value={`${details.weightG} g`} />
            <SpecRow label="Heel-to-toe drop" value={`${details.dropMm} mm`} />
            <SpecRow label="Materials" value={details.materials.join(" · ")} />
            <SpecRow label="Fit" value={details.fit} />
            <SpecRow label="Care" value={details.care} />
          </dl>
        )}

        {tab === "Reviews" && (
          <div className="flex flex-col gap-6">
            {rating.average !== null && (
              <p className="font-display text-3xl font-bold text-white">
                {rating.average} <span className="text-base font-normal text-zinc-500">/ 5 from {rating.count} reviews</span>
              </p>
            )}
            {reviews.length === 0 && <p className="text-zinc-500">No reviews yet.</p>}
            <ul className="flex flex-col gap-4">
              {reviews.map((review) => (
                <li key={review.id} className="rounded-2xl border border-white/10 p-6">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-accent">{"★".repeat(review.rating)}<span className="text-zinc-700">{"★".repeat(5 - review.rating)}</span></span>
                    <span className="text-xs uppercase tracking-[0.2em] text-zinc-500">{review.author}</span>
                  </div>
                  <p className="mt-3 font-semibold text-white">{review.title}</p>
                  <p className="mt-1 text-sm text-zinc-400">{review.body}</p>
                </li>
              ))}
            </ul>
          </div>
        )}

        {tab === "Shipping" && (
          <ul className="flex flex-col gap-4 text-sm">
            <li>Free standard shipping on orders over $150. Delivery in 3–5 working days.</li>
            <li>Free returns within 30 days, in unworn condition with the original box.</li>
            <li>Need help choosing a size? Half sizes are available on most models.</li>
          </ul>
        )}
      </div>
    </div>
  );
}

function SpecRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid gap-2 py-4 sm:grid-cols-[180px_1fr]">
      <dt className="text-xs uppercase tracking-[0.2em] text-zinc-500">{label}</dt>
      <dd className="text-sm text-zinc-200">{value}</dd>
    </div>
  );
}
