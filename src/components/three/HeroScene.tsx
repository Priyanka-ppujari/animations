"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float, Sparkles } from "@react-three/drei";
import { useEffect, useRef } from "react";
import { MathUtils, type Group, type Points } from "three";
import { LocalEnvironment } from "./LocalEnvironment";
import { ShoeModel } from "./ShoeModel";

const HERO_COLORS = { upper: "#ff5a1f", accent: "#fff4e6", sole: "#f5f5f4" };

// The hero section is 220vh tall with a sticky 100vh stage, so it scrolls
// through 120vh of travel. The shoe turns and then comes apart across that span.
const HERO_SCROLL_DISTANCE = 1.2;

const DRIFT_COUNT = 500;

// Created once when the module loads, so no random numbers are drawn during render.
const DRIFT_POSITIONS = createDriftPositions(DRIFT_COUNT);

function createDriftPositions(count: number) {
  const array = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    array[i * 3] = (Math.random() - 0.5) * 9;
    array[i * 3 + 1] = (Math.random() - 0.5) * 5;
    array[i * 3 + 2] = (Math.random() - 0.5) * 5 - 1;
  }
  return array;
}

function smoothstep(edge0: number, edge1: number, x: number) {
  const t = MathUtils.clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

function ScrollShoe() {
  const group = useRef<Group>(null);
  const progressRef = useRef(0);
  const explodeRef = useRef(0);

  useEffect(() => {
    const onScroll = () => {
      progressRef.current = MathUtils.clamp(
        window.scrollY / (window.innerHeight * HERO_SCROLL_DISTANCE),
        0,
        1,
      );
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useFrame((_state, delta) => {
    const shoe = group.current;
    if (!shoe) return;
    const p = progressRef.current;

    // Explode happens in the second half of the scroll, after the first turn.
    explodeRef.current = smoothstep(0.45, 0.9, p);

    shoe.rotation.y = MathUtils.damp(shoe.rotation.y, p * Math.PI * 2, 5, delta);
    shoe.rotation.x = MathUtils.damp(shoe.rotation.x, 0.25 - p * 0.35, 5, delta);
    shoe.position.x = MathUtils.damp(shoe.position.x, p * 0.6 - 0.3, 5, delta);
  });

  return (
    <group ref={group}>
      <Float speed={1.6} rotationIntensity={0} floatIntensity={0.35}>
        <ShoeModel colors={HERO_COLORS} explode={explodeRef} />
      </Float>
    </group>
  );
}

// The camera drifts toward the pointer for a subtle parallax.
function PointerRig() {
  useFrame((state, delta) => {
    const { camera, pointer } = state;
    camera.position.x = MathUtils.damp(camera.position.x, pointer.x * 0.5, 3, delta);
    camera.position.y = MathUtils.damp(camera.position.y, 0.4 + pointer.y * 0.25, 3, delta);
    camera.lookAt(0, -0.1, 0);
  });
  return null;
}

// Slow field of motes that drifts and swirls behind the shoe.
function DriftField() {
  const points = useRef<Points>(null);

  useFrame((state, delta) => {
    const field = points.current;
    if (!field) return;
    field.rotation.y += delta * 0.04;
    field.rotation.x = MathUtils.damp(field.rotation.x, state.pointer.y * 0.1, 2, delta);
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[DRIFT_POSITIONS, 3]} count={DRIFT_COUNT} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.025} color="#ffb38a" transparent opacity={0.55} depthWrite={false} sizeAttenuation />
    </points>
  );
}

export function HeroScene() {
  return (
    <Canvas camera={{ position: [0, 0.4, 4.6], fov: 34 }} dpr={[1, 2]}>
      <LocalEnvironment />
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} />
      <spotLight position={[-4, 4, -2]} intensity={40} angle={0.5} penumbra={1} color="#ff8a4c" />

      <PointerRig />
      <DriftField />
      <ScrollShoe />

      <Sparkles count={60} scale={[6, 3, 4]} size={3} speed={0.3} color="#ffb38a" />
      <ContactShadows position={[0, -0.9, 0]} opacity={0.45} scale={6} blur={2.6} far={2} />
    </Canvas>
  );
}
