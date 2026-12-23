"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DoubleSide,
  MathUtils,
  type Group,
  type Material,
  type Mesh,
  type PointLight,
  type SpotLight,
  TubeGeometry,
} from "three";
import { LocalEnvironment } from "@/components/three/LocalEnvironment";
import { buildMaskGeometry, buildMaskTextures, cordCurve } from "./maskModel";
import { clamp, isNarrowViewport, prefersReducedMotion, sampleKeyframes } from "./motion";

// Timeline across the three sections, measured on the track element:
// 0 = track top at the viewport centre, 1 = track bottom at the viewport centre.
// side: +1 right, -1 left (multiplied by a viewport-relative offset).
// Track layout: Origins ≈ 0–0.29, Craftsmanship ≈ 0.29–0.58, Collection ≈ 0.58–0.92, then a short spacer.
// The mask is fully gone by 0.98, before the Discover section reaches the viewport centre.
const FRAMES = [
  { p: -0.2, side: 1.25, y: -1.6, rotY: -1.3, rotX: 0.25, scale: 0.55, alpha: 0, rim: 0.2 },
  { p: -0.02, side: 1, y: 0, rotY: -0.55, rotX: 0.08, scale: 1, alpha: 1, rim: 0.6 },
  { p: 0.2, side: 1, y: 0, rotY: 0.22, rotX: -0.02, scale: 1, alpha: 1, rim: 0.7 },
  { p: 0.36, side: -1, y: 0.04, rotY: 0.95, rotX: 0.05, scale: 1.12, alpha: 1, rim: 1 },
  { p: 0.52, side: -1, y: 0, rotY: 0.45, rotX: -0.05, scale: 1.1, alpha: 1, rim: 0.9 },
  { p: 0.65, side: 1, y: 0, rotY: -0.5, rotX: 0.06, scale: 0.96, alpha: 1, rim: 0.65 },
  { p: 0.86, side: 1, y: 0, rotY: 0.12, rotX: -0.04, scale: 0.96, alpha: 1, rim: 0.75 },
  { p: 0.98, side: 0.7, y: 2.2, rotY: 1.1, rotX: -0.3, scale: 0.5, alpha: 0, rim: 0.2 },
];
const KEYS = ["side", "y", "rotY", "rotX", "scale", "alpha", "rim"] as const;

function trackProgress() {
  const track = document.getElementById("mask-track");
  if (!track) return -1;
  const rect = track.getBoundingClientRect();
  return (window.innerHeight * 0.5 - rect.top) / rect.height;
}

function SignatureMask() {
  const group = useRef<Group>(null);
  const tilt = useRef<Group>(null);
  const rimLight = useRef<SpotLight>(null);
  const glow = useRef<PointLight>(null);
  const state = useRef<Record<(typeof KEYS)[number], number> | null>(null);

  const geometry = useMemo(() => buildMaskGeometry(), []);
  const textures = useMemo(() => buildMaskTextures(), []);
  const cords = useMemo(() => [new TubeGeometry(cordCurve(-1), 80, 0.016, 8), new TubeGeometry(cordCurve(1), 80, 0.016, 8)], []);

  useEffect(
    () => () => {
      geometry.front.dispose();
      geometry.back.dispose();
      geometry.rim.dispose();
      cords.forEach((cord) => cord.dispose());
      textures.map.dispose();
      textures.metalnessMap.dispose();
      textures.roughnessMap.dispose();
    },
    [geometry, cords, textures],
  );

  const viewport = useThree((s) => s.viewport);

  useFrame((frame, delta) => {
    const root = group.current;
    if (!root) return;
    const reduced = prefersReducedMotion();
    const narrow = isNarrowViewport();
    const target = sampleKeyframes(FRAMES, clamp(trackProgress(), -0.3, 1.2), [...KEYS]);

    // Inertia: values glide toward the scroll target and settle over about 1.5s after scrolling stops.
    if (!state.current || reduced) state.current = { ...target };
    const s = state.current;
    const dt = Math.min(delta, 0.12);
    for (const key of KEYS) s[key] = MathUtils.damp(s[key], target[key], 3.2, dt);

    const sideOffset = narrow ? 0 : viewport.width * 0.24;
    const baseScale = narrow ? Math.min(0.7, viewport.width * 0.2) : Math.min(1.05, viewport.height * 0.2);
    const float = reduced ? 0 : Math.sin(frame.clock.elapsedTime * 0.8) * 0.04;
    root.position.set(s.side * sideOffset, s.y * viewport.height * 0.5 + float + (narrow ? viewport.height * 0.2 : 0), 0);
    root.rotation.set(s.rotX, s.rotY, 0);
    root.scale.setScalar(s.scale * baseScale);
    root.visible = s.alpha > 0.01;

    // Pointer adds a gentle extra tilt, so the carving responds to the viewer.
    if (tilt.current && !reduced) {
      tilt.current.rotation.y = MathUtils.damp(tilt.current.rotation.y, frame.pointer.x * 0.18, 2.5, dt);
      tilt.current.rotation.x = MathUtils.damp(tilt.current.rotation.x, -frame.pointer.y * 0.12, 2.5, dt);
    }

    const transparent = s.alpha < 0.999;
    root.traverse((object) => {
      const material = (object as Mesh).material as Material | undefined;
      if (!material || Array.isArray(material)) return;
      material.opacity = s.alpha;
      if (material.transparent !== transparent) {
        material.transparent = transparent;
        material.needsUpdate = true;
      }
    });
    if (rimLight.current) rimLight.current.intensity = 30 + s.rim * 70;
    if (glow.current) glow.current.intensity = 0.6 + s.rim * 1.6;
  });

  return (
    <>
      <spotLight ref={rimLight} position={[-3.5, 2.5, -3]} angle={0.6} penumbra={1} color="#9d7bff" intensity={60} />
      <pointLight ref={glow} position={[0, -1.5, 2]} color="#6a5acd" intensity={1} distance={8} />
      <group ref={group}>
        <group ref={tilt}>
          <mesh geometry={geometry.front} castShadow>
            <meshPhysicalMaterial
              map={textures.map}
              metalnessMap={textures.metalnessMap}
              roughnessMap={textures.roughnessMap}
              metalness={1}
              roughness={1}
              clearcoat={0.4}
              clearcoatRoughness={0.35}
              envMapIntensity={0.55}
            />
          </mesh>
          <mesh geometry={geometry.back}>
            <meshStandardMaterial color="#2a2030" roughness={0.75} />
          </mesh>
          <mesh geometry={geometry.rim}>
            <meshStandardMaterial color="#b5a284" roughness={0.6} side={DoubleSide} />
          </mesh>
          {cords.map((cord, i) => (
            <mesh key={i} geometry={cord}>
              <meshStandardMaterial color="#5b3f8c" roughness={0.45} />
            </mesh>
          ))}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.9, -1.34, -0.12]}>
              <mesh>
                <cylinderGeometry args={[0.035, 0.035, 0.06, 16]} />
                <meshStandardMaterial color="#c9a35a" metalness={1} roughness={0.25} />
              </mesh>
              <mesh position={[0, -0.16, 0]}>
                <coneGeometry args={[0.07, 0.26, 20, 1, true]} />
                <meshStandardMaterial color="#6b4fa0" roughness={0.8} side={DoubleSide} />
              </mesh>
            </group>
          ))}
          {[-1, 1].map((side) => (
            <mesh key={`ring${side}`} position={[side * 0.8, 0.16, 0.05]} rotation={[0, Math.PI / 2, 0]}>
              <torusGeometry args={[0.035, 0.011, 10, 24]} />
              <meshStandardMaterial color="#c9a35a" metalness={1} roughness={0.25} />
            </mesh>
          ))}
        </group>
      </group>
    </>
  );
}

export default function MaskStage() {
  const [active, setActive] = useState(false);

  // Only render frames while the track (plus a margin) is near the viewport.
  useEffect(() => {
    const track = document.getElementById("mask-track");
    if (!track) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), {
      rootMargin: "60% 0px 60% 0px",
    });
    observer.observe(track);
    return () => observer.disconnect();
  }, []);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5]" style={{ visibility: active ? "visible" : "hidden" }}>
      <Canvas
        frameloop={active ? "always" : "never"}
        camera={{ position: [0, 0, 6], fov: 32 }}
        dpr={[1, 1.75]}
        gl={{ antialias: true, alpha: true }}
      >
        <LocalEnvironment />
        <ambientLight intensity={0.12} />
        <directionalLight position={[2.5, 3, 4]} intensity={1.25} color="#f3ecff" />
        <directionalLight position={[-3, -1, 2]} intensity={0.35} color="#8fa0ff" />
        <SignatureMask />
      </Canvas>
    </div>
  );
}
