"use client";

// React Three Fiber 9.x creates a THREE.Clock for every Canvas, and three 0.186 logs a deprecation
// warning for it. Nothing in this project uses Clock, so drop that one message in development only.
// Remove this once @react-three/fiber switches to THREE.Timer.
const CLOCK_WARNING = "THREE.Clock: This module has been deprecated";

if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
  const originalWarn = console.warn;

  console.warn = (...args: unknown[]) => {
    if (typeof args[0] === "string" && args[0].includes(CLOCK_WARNING)) return;
    originalWarn(...args);
  };
}

export function QuietDevWarnings() {
  return null;
}
