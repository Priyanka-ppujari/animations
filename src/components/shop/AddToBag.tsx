"use client";

import Link from "next/link";
import { useState } from "react";
import { useCart } from "@/components/cart/CartProvider";

type Props = {
  product: {
    slug: string;
    name: string;
    priceCents: number;
    color: string;
    sizes: number[];
  };
};

export function AddToBag({ product }: Props) {
  const { addItem } = useCart();
  const [size, setSize] = useState<number | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  function handleAdd() {
    if (size === null) return;
    addItem(
      {
        slug: product.slug,
        name: product.name,
        priceCents: product.priceCents,
        color: product.color,
        size,
      },
      quantity,
    );
    setAdded(true);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <p className="mb-3 text-sm font-medium text-zinc-300">Select size (US)</p>
        <div className="flex flex-wrap gap-2">
          {product.sizes.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={size === option}
              onClick={() => {
                setSize(option);
                setAdded(false);
              }}
              className={`h-11 w-14 rounded-xl border text-sm font-medium transition-colors ${
                size === option
                  ? "border-accent bg-accent text-zinc-950"
                  : "border-white/15 hover:border-white/40"
              }`}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <label htmlFor="quantity" className="text-sm font-medium text-zinc-300">
          Quantity
        </label>
        <select
          id="quantity"
          value={quantity}
          onChange={(event) => setQuantity(Number(event.target.value))}
          className="h-11 rounded-xl border border-white/15 bg-zinc-900 px-3 text-sm"
        >
          {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={handleAdd}
        disabled={size === null}
        className="h-14 rounded-full bg-accent text-base font-semibold text-zinc-950 transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {size === null ? "Choose a size" : "Add to bag"}
      </button>

      {added && (
        <p className="text-sm text-emerald-400">
          Added to your bag.{" "}
          <Link href="/cart" className="underline underline-offset-4">
            View bag
          </Link>
        </p>
      )}
    </div>
  );
}
