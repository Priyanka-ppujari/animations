"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo, useRef, type RefObject } from "react";
import {
  BufferGeometry,
  Color,
  CylinderGeometry,
  ExtrudeGeometry,
  Group,
  Mesh,
  MathUtils,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Shape,
} from "three";

export type ShoeColors = {
  upper: string;
  accent: string;
  sole: string;
};

// The sneaker is built from extruded side profiles (upper, sole, side stripes) plus lace bars.
// Units are roughly metres: the shoe is ~2.3 long, toe pointing along +x.
const UPPER_DEPTH = 0.7;
const SOLE_DEPTH = 0.8;
const STRIPE_DEPTH = 0.04;
const LACES = [
  { x: 0.2, y: 0.9 },
  { x: 0.32, y: 0.9 },
  { x: 0.45, y: 0.87 },
  { x: 0.55, y: 0.83 },
];

function upperShape() {
  const shape = new Shape();
  shape.moveTo(-1.1, 0.3);
  shape.bezierCurveTo(-1.2, 0.65, -1.12, 0.98, -0.85, 1.02);
  shape.lineTo(-0.25, 1.0);
  shape.quadraticCurveTo(-0.02, 0.96, 0.05, 0.84);
  shape.quadraticCurveTo(0.3, 0.92, 0.6, 0.78);
  shape.bezierCurveTo(0.8, 0.7, 0.98, 0.56, 1.08, 0.44);
  shape.bezierCurveTo(1.18, 0.34, 1.16, 0.22, 1.02, 0.22);
  shape.lineTo(-1.0, 0.22);
  shape.quadraticCurveTo(-1.08, 0.24, -1.1, 0.3);
  return shape;
}

function soleShape() {
  const shape = new Shape();
  shape.moveTo(-1.02, 0.0);
  shape.lineTo(0.98, 0.0);
  shape.bezierCurveTo(1.2, 0.0, 1.24, 0.14, 1.16, 0.2);
  shape.bezierCurveTo(1.12, 0.24, 1.06, 0.26, 1.0, 0.26);
  shape.lineTo(-1.04, 0.26);
  shape.bezierCurveTo(-1.16, 0.26, -1.18, 0.1, -1.02, 0.0);
  return shape;
}

function stripeShape() {
  const shape = new Shape();
  shape.moveTo(-0.92, 0.5);
  shape.quadraticCurveTo(0, 0.4, 0.85, 0.6);
  shape.lineTo(0.85, 0.54);
  shape.quadraticCurveTo(0, 0.45, -0.92, 0.55);
  shape.closePath();
  return shape;
}

type ShoeGeometries = {
  upper: BufferGeometry;
  sole: BufferGeometry;
  stripeLeft: BufferGeometry;
  stripeRight: BufferGeometry;
  lace: BufferGeometry;
};

// Geometry does not depend on colour, so it is built once and shared by every shoe.
let geometries: ShoeGeometries | null = null;

function getGeometries(): ShoeGeometries {
  if (geometries) return geometries;

  const upper = new ExtrudeGeometry(upperShape(), {
    depth: UPPER_DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 8,
    curveSegments: 32,
  }).translate(0, 0, -UPPER_DEPTH / 2);

  const sole = new ExtrudeGeometry(soleShape(), {
    depth: SOLE_DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.05,
    bevelSize: 0.05,
    bevelSegments: 6,
    curveSegments: 24,
  }).translate(0, 0, -SOLE_DEPTH / 2);

  const stripe = new ExtrudeGeometry(stripeShape(), {
    depth: STRIPE_DEPTH,
    bevelEnabled: false,
  });

  // Sit the stripe just outside each side face of the upper.
  const stripeRight = stripe.clone().translate(0, 0, 0.4);
  const stripeLeft = stripe.clone().translate(0, 0, -0.4 - STRIPE_DEPTH);
  stripe.dispose();

  const lace = new CylinderGeometry(0.022, 0.022, 0.75, 10).rotateX(Math.PI / 2);

  geometries = { upper, sole, stripeLeft, stripeRight, lace };
  return geometries;
}

// Colour changes morph over a few frames instead of snapping.
function morphColor(material: { color: Color } | null, target: Color, delta: number) {
  material?.color.lerp(target, 1 - Math.exp(-6 * delta));
}

type ShoeModelProps = {
  colors: ShoeColors;
  // 0 = assembled, 1 = fully exploded. Read every frame, so pass a ref to avoid re-renders.
  explode?: RefObject<number>;
};

export function ShoeModel({ colors, explode }: ShoeModelProps) {
  const geo = getGeometries();

  const upperRef = useRef<Mesh>(null);
  const soleRef = useRef<Mesh>(null);
  const leftRef = useRef<Mesh>(null);
  const rightRef = useRef<Mesh>(null);
  const laceRef = useRef<Group>(null);

  const upperMat = useRef<MeshPhysicalMaterial>(null);
  const soleMat = useRef<MeshStandardMaterial>(null);
  const leftMat = useRef<MeshStandardMaterial>(null);
  const rightMat = useRef<MeshStandardMaterial>(null);

  const targets = useMemo(
    () => ({
      upper: new Color(colors.upper),
      sole: new Color(colors.sole),
      accent: new Color(colors.accent),
    }),
    [colors.upper, colors.sole, colors.accent],
  );

  const amount = useRef(0);

  useFrame((_state, delta) => {
    amount.current = MathUtils.damp(amount.current, explode?.current ?? 0, 4, delta);
    const e = amount.current;

    upperRef.current?.position.set(0, e * 0.9, 0);
    soleRef.current?.position.set(0, -e * 0.7, 0);
    leftRef.current?.position.set(0, 0, -e * 1.1);
    rightRef.current?.position.set(0, 0, e * 1.1);
    laceRef.current?.position.set(0, e * 1.5, e * 0.4);

    morphColor(upperMat.current, targets.upper, delta);
    morphColor(soleMat.current, targets.sole, delta);
    morphColor(leftMat.current, targets.accent, delta);
    morphColor(rightMat.current, targets.accent, delta);
  });

  return (
    <group position={[0, -0.5, 0]}>
      <mesh ref={upperRef} geometry={geo.upper}>
        <meshPhysicalMaterial
          ref={upperMat}
          color={colors.upper}
          roughness={0.5}
          clearcoat={0.4}
          clearcoatRoughness={0.3}
        />
      </mesh>

      <mesh ref={soleRef} geometry={geo.sole}>
        <meshStandardMaterial ref={soleMat} color={colors.sole} roughness={0.6} />
      </mesh>

      <mesh ref={leftRef} geometry={geo.stripeLeft}>
        <meshStandardMaterial ref={leftMat} color={colors.accent} roughness={0.35} />
      </mesh>
      <mesh ref={rightRef} geometry={geo.stripeRight}>
        <meshStandardMaterial ref={rightMat} color={colors.accent} roughness={0.35} />
      </mesh>

      <group ref={laceRef}>
        {LACES.map((lace) => (
          <mesh key={`${lace.x}-${lace.y}`} geometry={geo.lace} position={[lace.x, lace.y + 0.03, 0]}>
            <meshStandardMaterial color="#f8fafc" roughness={0.6} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
