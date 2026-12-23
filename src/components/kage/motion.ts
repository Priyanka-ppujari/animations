"use client";

import { useSyncExternalStore } from "react";

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

export function smoothstep(edge0: number, edge1: number, x: number) {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

// Eases between neighbouring keyframes, so the motion accelerates and settles into each hold.
export function sampleKeyframes<K extends string>(frames: Array<{ p: number } & Record<K, number>>, p: number, keys: K[]) {
  const out = {} as Record<K, number>;
  if (p <= frames[0].p) {
    for (const key of keys) out[key] = frames[0][key];
    return out;
  }
  const last = frames[frames.length - 1];
  if (p >= last.p) {
    for (const key of keys) out[key] = last[key];
    return out;
  }
  let i = 0;
  while (i < frames.length - 2 && p > frames[i + 1].p) i++;
  const a = frames[i];
  const b = frames[i + 1];
  const t = smoothstep(a.p, b.p, p);
  for (const key of keys) out[key] = lerp(a[key], b[key], t);
  return out;
}

// Exponential approach toward a target. A time constant of 0.4s settles visibly within ~1.5s, with no snap.
export function approach(current: number, target: number, dt: number, timeConstant: number) {
  if (timeConstant <= 0) return target;
  const next = current + (target - current) * (1 - Math.exp(-dt / timeConstant));
  return Math.abs(next - target) < 1e-5 ? target : next;
}

// Fades a passage in and out around its window [start, end] of the timeline.
export function windowAlpha(p: number, start: number, end: number, ramp = 0.035) {
  return smoothstep(start - ramp, start + ramp * 0.6, p) * (1 - smoothstep(end - ramp * 0.6, end + ramp, p));
}

function subscribeReducedMotion(callback: () => void) {
  const query = window.matchMedia("(prefers-reduced-motion: reduce)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReducedMotion,
    () => window.matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function isNarrowViewport() {
  return typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches;
}
