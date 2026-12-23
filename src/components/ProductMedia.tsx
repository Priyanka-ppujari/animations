"use client";

import Image from "next/image";
import { useInView } from "motion/react";
import { useRef } from "react";
import type { ShoeColors } from "./three/ShoeModel";
import { ShoeThumbnail } from "./three/ShoeThumbnail";

type Props = {
  name: string;
  photo: string | null;
  colors: ShoeColors;
  className?: string;
};

// Shows a real product photo when one exists in public/images/products.
// Otherwise a live 3D shoe, which only mounts once it is near the viewport.
export function ProductMedia({ name, photo, colors, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { margin: "200px 0px" });

  return (
    <div ref={ref} className={`relative overflow-hidden ${className ?? ""}`}>
      {photo ? (
        <Image
          src={photo}
          alt={`${name} sneaker`}
          fill
          sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-700 group-hover:scale-105"
        />
      ) : (
        inView && <ShoeThumbnail colors={colors} />
      )}
    </div>
  );
}
