"use client";

import { motion, useScroll, useSpring, useMotionValue, useMotionTemplate } from "motion/react";
import { useEffect } from "react";

// Thin accent bar at the top of the viewport that fills as the page scrolls.
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 120, damping: 24, restDelta: 0.001 });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[2px] origin-left bg-accent"
    />
  );
}

// A soft light that follows the pointer across the whole page, plus a film-grain overlay.
export function CursorGlow() {
  const x = useMotionValue(-400);
  const y = useMotionValue(-400);
  const background = useMotionTemplate`radial-gradient(420px circle at ${x}px ${y}px, rgba(255,90,31,0.10), transparent 70%)`;

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      x.set(event.clientX);
      y.set(event.clientY);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [x, y]);

  return (
    <>
      <motion.div aria-hidden="true" style={{ background }} className="pointer-events-none fixed inset-0 z-[1]" />
      <div aria-hidden="true" className="grain pointer-events-none fixed inset-0 z-[2]" />
    </>
  );
}
