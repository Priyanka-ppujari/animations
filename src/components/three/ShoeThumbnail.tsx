"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, type ReactNode } from "react";
import type { Group } from "three";
import { LocalEnvironment } from "./LocalEnvironment";
import { ShoeModel, type ShoeColors } from "./ShoeModel";

function Spin({ children }: { children: ReactNode }) {
  const group = useRef<Group>(null);
  useFrame((_state, delta) => {
    if (group.current) group.current.rotation.y += delta * 0.6;
  });
  return <group ref={group}>{children}</group>;
}

// A small, always-spinning shoe used on cards when no photo is available.
export function ShoeThumbnail({ colors }: { colors: ShoeColors }) {
  return (
    <Canvas camera={{ position: [0, 0.5, 3.4], fov: 30 }} dpr={[1, 1.5]}>
      <LocalEnvironment />
      <ambientLight intensity={0.4} />
      <directionalLight position={[3, 5, 4]} intensity={1.4} />
      <Spin>
        <ShoeModel colors={colors} />
      </Spin>
    </Canvas>
  );
}
