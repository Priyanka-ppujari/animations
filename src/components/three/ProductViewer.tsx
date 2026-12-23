"use client";

import { Canvas } from "@react-three/fiber";
import { ContactShadows, Float, OrbitControls } from "@react-three/drei";
import { useRef, useState } from "react";
import { LocalEnvironment } from "./LocalEnvironment";
import { ShoeModel, type ShoeColors } from "./ShoeModel";

export function ProductViewer({ colors }: { colors: ShoeColors }) {
  const explode = useRef(0);
  const [exploded, setExploded] = useState(false);

  function toggleExploded() {
    const next = !exploded;
    explode.current = next ? 1 : 0;
    setExploded(next);
  }

  return (
    <div className="relative h-[420px] w-full overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-b from-zinc-800/60 to-zinc-950 sm:h-[560px]">
      <Canvas camera={{ position: [0, 0.6, 3.8], fov: 32 }} dpr={[1, 2]}>
        <LocalEnvironment />
        <ambientLight intensity={0.4} />
        <directionalLight position={[3, 5, 4]} intensity={1.5} />

        <Float speed={1.4} rotationIntensity={0} floatIntensity={0.3}>
          <group rotation={[0, 0.6, 0]}>
            <ShoeModel colors={colors} explode={explode} />
          </group>
        </Float>

        <ContactShadows position={[0, -0.9, 0]} opacity={0.5} scale={5} blur={2.5} far={1.6} />
        <OrbitControls
          enablePan={false}
          minDistance={2.2}
          maxDistance={6}
          autoRotate={!exploded}
          autoRotateSpeed={1.2}
          target={[0, -0.1, 0]}
        />
      </Canvas>

      <div className="absolute left-4 top-4 flex gap-2">
        <button
          type="button"
          onClick={toggleExploded}
          aria-pressed={exploded}
          className="rounded-full border border-white/15 bg-zinc-950/70 px-4 py-2 text-xs font-medium uppercase tracking-[0.2em] text-white backdrop-blur transition-colors hover:border-accent"
        >
          {exploded ? "Assemble" : "Explode view"}
        </button>
      </div>

      <p className="pointer-events-none absolute bottom-4 left-0 right-0 text-center text-xs uppercase tracking-[0.3em] text-zinc-500">
        Drag to rotate
      </p>
    </div>
  );
}
