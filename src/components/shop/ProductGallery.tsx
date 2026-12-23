"use client";

import Image from "next/image";
import { useState } from "react";
import { ProductViewer } from "@/components/three/ProductViewer";
import type { ShoeColors } from "@/components/three/ShoeModel";

type Props = {
  name: string;
  photo: string | null;
  colors: ShoeColors;
};

// Photo and 3D views share the same frame. Photo is the default when one exists.
export function ProductGallery({ name, photo, colors }: Props) {
  const [view, setView] = useState<"photo" | "3d">(photo ? "photo" : "3d");

  return (
    <div className="flex flex-col gap-4">
      <div className="relative h-[420px] w-full overflow-hidden rounded-[32px] border border-white/10 bg-zinc-900 sm:h-[560px]">
        {view === "photo" && photo ? (
          <Image
            src={photo}
            alt={`${name} sneaker`}
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <ProductViewer colors={colors} />
        )}
      </div>

      {photo && (
        <div role="tablist" aria-label="Product view" className="flex gap-2 self-start rounded-full border border-white/10 p-1 text-xs uppercase tracking-[0.2em]">
          {(["photo", "3d"] as const).map((option) => (
            <button
              key={option}
              role="tab"
              type="button"
              aria-selected={view === option}
              onClick={() => setView(option)}
              className={`rounded-full px-4 py-2 transition-colors ${
                view === option ? "bg-accent text-zinc-950" : "text-zinc-400 hover:text-white"
              }`}
            >
              {option === "photo" ? "Photo" : "3D view"}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
