"use client";

import { motion } from "motion/react";
import { HeroScene } from "@/components/three/HeroScene";
import { MagneticLink } from "@/components/ui/MagneticLink";

export function Hero() {
  return (
    <section className="relative h-[220vh]">
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="absolute inset-0">
          <HeroScene />
        </div>

        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-6xl flex-col justify-between px-4 pb-12 pt-28 sm:px-8">
          <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.35em] text-zinc-400">
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8 }}
              className="text-accent"
            >
              Independent performance footwear
            </motion.span>
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="hidden sm:inline"
            >
              Scroll to dissect
            </motion.span>
          </div>

          <div className="flex flex-col gap-8">
            <h1 className="font-display text-[clamp(2.2rem,7.5vw,7rem)] font-bold uppercase leading-[0.95] tracking-tight">
              {["Move different.", "Move forward."].map((line, index) => (
                <span key={line} className="block overflow-hidden">
                  <motion.span
                    className="inline-block"
                    initial={{ y: "105%" }}
                    animate={{ y: "0%" }}
                    transition={{ duration: 1.1, delay: 0.15 + index * 0.12, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {index === 1 ? <span className="text-accent">{line}</span> : line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.9 }}
              className="flex flex-col items-start gap-6 sm:flex-row sm:items-end sm:justify-between"
            >
              <p className="max-w-sm text-sm leading-relaxed text-zinc-300 sm:text-base">
                The Aero Runner, rebuilt around a carbon-infused plate. Keep scrolling and watch it come apart
                layer by layer.
              </p>
              <div className="pointer-events-auto">
                <MagneticLink
                  href="/shop"
                  className="inline-flex h-14 items-center rounded-full bg-accent px-8 text-sm font-semibold text-primary transition-opacity hover:opacity-90"
                >
                  Shop now
                </MagneticLink>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
