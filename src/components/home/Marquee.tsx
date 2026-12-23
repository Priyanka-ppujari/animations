"use client";

import { motion } from "motion/react";

const WORDS = ["Engineered in the lab", "Carbon-infused plates", "Built for motion", "Tested on 40 terrains"];

// An endless ticker. The track is duplicated so the loop is seamless at -50%.
export function Marquee() {
  const items = [...WORDS, ...WORDS];

  return (
    <div className="relative overflow-hidden border-y border-white/10 bg-zinc-950 py-5" aria-hidden="true">
      <motion.div
        className="flex w-max gap-12 whitespace-nowrap font-display text-2xl font-bold uppercase tracking-tight text-zinc-500 sm:text-4xl"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 28, ease: "linear", repeat: Infinity }}
      >
        {items.map((word, index) => (
          <span key={`${word}-${index}`} className="flex items-center gap-12">
            {word}
            <span className="text-accent">✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}
