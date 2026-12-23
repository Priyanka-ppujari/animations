import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  SRGBColorSpace,
  Vector3,
} from "three";

// The KAGE signature mask: a Noh-style face shell with a fox spirit's markings.
// Units: the face spans about x -0.82..0.82 and y -1.25..1.2.

const COLS = 170;
const ROWS = 270;
const Y_MIN = -1.25;
const Y_MAX = 1.2;
const THICKNESS = 0.045;

const gauss = (x: number, y: number, cx: number, cy: number, sx: number, sy: number) =>
  Math.exp(-(((x - cx) / sx) ** 2) - ((y - cy) / sy) ** 2);

const band = (v: number, a: number, b: number, soft: number) => {
  const s = (e0: number, e1: number, t: number) => {
    const k = Math.min(1, Math.max(0, (t - e0) / (e1 - e0)));
    return k * k * (3 - 2 * k);
  };
  return s(a - soft, a + soft, v) * (1 - s(b - soft, b + soft, v));
};

// Half-width of the face outline at height y: rounded brow, full cheeks, narrow chin.
export function halfWidth(y: number) {
  if (y >= 0) return 0.82 * Math.pow(Math.max(0, 1 - (y / 1.22) ** 2), 0.5);
  return 0.82 * Math.pow(Math.max(0, 1 - Math.pow(-y / 1.28, 2.6)), 0.55);
}

// Relief of the carved face.
function surfaceZ(u: number, x: number, y: number) {
  // The cross-curve shrinks with the outline, so the crown and chin round off instead of forming a ridge.
  const widthRatio = halfWidth(y) / 0.82;
  let z = 0.5 * Math.pow(Math.max(0, 1 - u * u), 0.55) * Math.pow(widthRatio, 0.6) - 0.1 * y * y;
  z += 0.07 * (gauss(x, y, -0.34, 0.36, 0.22, 0.08) + gauss(x, y, 0.34, 0.36, 0.22, 0.08)); // brow
  z -= 0.085 * (gauss(x, y, -0.34, 0.14, 0.2, 0.11) + gauss(x, y, 0.34, 0.14, 0.2, 0.11)); // eye sockets
  z += 0.2 * Math.exp(-((x / 0.085) ** 2)) * band(y, -0.42, 0.28, 0.08); // nose bridge
  z += 0.06 * gauss(x, y, 0, -0.4, 0.12, 0.08); // nose tip
  z += 0.035 * (gauss(x, y, -0.1, -0.44, 0.06, 0.05) + gauss(x, y, 0.1, -0.44, 0.06, 0.05)); // nostril wings
  z += 0.06 * (gauss(x, y, -0.45, -0.12, 0.18, 0.16) + gauss(x, y, 0.45, -0.12, 0.18, 0.16)); // cheekbones
  z -= 0.03 * (gauss(x, y, -0.38, -0.56, 0.14, 0.14) + gauss(x, y, 0.38, -0.56, 0.14, 0.14)); // hollows
  z += 0.05 * gauss(x, y, 0, -0.66, 0.2, 0.05); // upper lip
  z += 0.045 * gauss(x, y, 0, -0.79, 0.17, 0.05); // lower lip
  z -= 0.03 * gauss(x, y, 0, -0.725, 0.11, 0.012); // mouth line
  z += 0.06 * gauss(x, y, 0, -1.0, 0.18, 0.12); // chin
  z += 0.03 * gauss(x, y, 0, 0.72, 0.42, 0.3); // forehead
  return z;
}

// Almond eye openings, lifted slightly at the outer corners.
function inEyeHole(x: number, y: number) {
  for (const side of [-1, 1]) {
    const dx = x - side * 0.34;
    if (Math.abs(dx) > 0.125) continue;
    const dy = y - 0.13 - side * dx * 0.14;
    if (Math.abs(dy) < 0.036 * (1 - (dx / 0.125) ** 2)) return true;
  }
  return false;
}

export type MaskGeometries = { front: BufferGeometry; back: BufferGeometry; rim: BufferGeometry };

export function buildMaskGeometry(): MaskGeometries {
  const count = (COLS + 1) * (ROWS + 1);
  const pos = new Float32Array(count * 3);
  const uv = new Float32Array(count * 2);
  for (let r = 0; r <= ROWS; r++) {
    const v = r / ROWS;
    const y = Y_MIN + v * (Y_MAX - Y_MIN);
    const hw = halfWidth(y);
    for (let c = 0; c <= COLS; c++) {
      const u = (c / COLS) * 2 - 1;
      const x = u * hw;
      const i = r * (COLS + 1) + c;
      pos.set([x, y, surfaceZ(u, x, y)], i * 3);
      uv.set([c / COLS, v], i * 2);
    }
  }

  const index: number[] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      const a = r * (COLS + 1) + c;
      const b = a + 1;
      const d = a + COLS + 1;
      const e = d + 1;
      const cx = (pos[a * 3] + pos[e * 3]) / 2;
      const cy = (pos[a * 3 + 1] + pos[e * 3 + 1]) / 2;
      if (inEyeHole(cx, cy)) continue;
      index.push(a, b, e, a, e, d);
    }
  }

  const front = new BufferGeometry();
  front.setAttribute("position", new BufferAttribute(pos, 3));
  front.setAttribute("uv", new BufferAttribute(uv, 2));
  front.setIndex(index);
  front.computeVertexNormals();

  // Back shell: the front pushed inward along its normals, with reversed winding.
  const normals = front.getAttribute("normal") as BufferAttribute;
  const backPos = new Float32Array(pos.length);
  for (let i = 0; i < count; i++) {
    backPos[i * 3] = pos[i * 3] - normals.getX(i) * THICKNESS;
    backPos[i * 3 + 1] = pos[i * 3 + 1] - normals.getY(i) * THICKNESS;
    backPos[i * 3 + 2] = pos[i * 3 + 2] - normals.getZ(i) * THICKNESS;
  }
  const backIndex: number[] = [];
  for (let k = 0; k < index.length; k += 3) backIndex.push(index[k], index[k + 2], index[k + 1]);
  const back = new BufferGeometry();
  back.setAttribute("position", new BufferAttribute(backPos, 3));
  back.setAttribute("uv", new BufferAttribute(uv.slice(), 2));
  back.setIndex(backIndex);
  back.computeVertexNormals();

  // Rim: walls along every boundary edge (the outline and both eye openings), giving the carving its depth.
  const edgeUse = new Map<string, [number, number, number]>();
  for (let k = 0; k < index.length; k += 3) {
    const tri = [index[k], index[k + 1], index[k + 2]];
    for (let s = 0; s < 3; s++) {
      const a = tri[s];
      const b = tri[(s + 1) % 3];
      const key = a < b ? `${a}_${b}` : `${b}_${a}`;
      const found = edgeUse.get(key);
      if (found) found[2]++;
      else edgeUse.set(key, [a, b, 1]);
    }
  }
  const rimPos: number[] = [];
  for (const [a, b, uses] of edgeUse.values()) {
    if (uses !== 1) continue;
    // Skip degenerate edges where the outline pinches to a point at the very top and bottom rows.
    const len = Math.hypot(pos[a * 3] - pos[b * 3], pos[a * 3 + 1] - pos[b * 3 + 1]);
    if (len < 1e-6) continue;
    const fa = [pos[a * 3], pos[a * 3 + 1], pos[a * 3 + 2]];
    const fb = [pos[b * 3], pos[b * 3 + 1], pos[b * 3 + 2]];
    const ba = [backPos[a * 3], backPos[a * 3 + 1], backPos[a * 3 + 2]];
    const bb = [backPos[b * 3], backPos[b * 3 + 1], backPos[b * 3 + 2]];
    rimPos.push(...fa, ...bb, ...fb, ...fa, ...ba, ...bb);
  }
  const rim = new BufferGeometry();
  rim.setAttribute("position", new BufferAttribute(new Float32Array(rimPos), 3));
  rim.computeVertexNormals();

  return { front, back, rim };
}

// Silk cords tied at the temples, falling behind the mask.
export function cordCurve(side: -1 | 1) {
  return new CatmullRomCurve3([
    new Vector3(side * 0.8, 0.16, 0.05),
    new Vector3(side * 0.95, 0.12, -0.18),
    new Vector3(side * 1.0, -0.3, -0.28),
    new Vector3(side * 0.93, -0.85, -0.2),
    new Vector3(side * 0.9, -1.3, -0.12),
  ]);
}

// ---------- Painted surface ----------

const TEX = 1024;

// Converts a point on the face (x, y) to texture pixels, following the same mapping as the UVs.
function toCanvas(x: number, y: number): [number, number] {
  const hw = Math.max(0.05, halfWidth(y));
  const u = (x / hw + 1) / 2;
  const v = (y - Y_MIN) / (Y_MAX - Y_MIN);
  return [u * TEX, (1 - v) * TEX];
}

type Painter = (ctx: CanvasRenderingContext2D, gold: string) => void;

function path(ctx: CanvasRenderingContext2D, points: Array<[number, number]>, close = true) {
  ctx.beginPath();
  points.forEach(([x, y], i) => {
    const [cx, cy] = toCanvas(x, y);
    if (i === 0) ctx.moveTo(cx, cy);
    else ctx.lineTo(cx, cy);
  });
  if (close) ctx.closePath();
}

// Samples a smooth curve through points, so painted strokes follow the face mapping.
function curvePoints(points: Array<[number, number]>, steps = 40) {
  const out: Array<[number, number]> = [];
  const curve = new CatmullRomCurve3(points.map(([x, y]) => new Vector3(x, y, 0)));
  for (let i = 0; i <= steps; i++) {
    const p = curve.getPoint(i / steps);
    out.push([p.x, p.y]);
  }
  return out;
}

const paintGoldAndMarks: Painter = (ctx, gold) => {
  // Fox-spirit flames sweeping from the outer eye corners toward the temples.
  for (const side of [-1, 1]) {
    const flame = [
      ...curvePoints([
        [side * 0.47, 0.17],
        [side * 0.58, 0.3],
        [side * 0.66, 0.5],
        [side * 0.6, 0.72],
      ]),
      ...curvePoints([
        [side * 0.6, 0.72],
        [side * 0.56, 0.52],
        [side * 0.5, 0.34],
        [side * 0.44, 0.2],
      ]),
    ];
    ctx.fillStyle = gold;
    path(ctx, flame);
    ctx.fill();
  }
  // Forehead crest: a crescent moon above three dots.
  ctx.fillStyle = gold;
  const [mx, my] = toCanvas(0, 0.6);
  ctx.save();
  ctx.beginPath();
  ctx.arc(mx, my, 34, 0, Math.PI * 2);
  ctx.clip();
  ctx.beginPath();
  ctx.arc(mx, my, 34, 0, Math.PI * 2);
  ctx.moveTo(mx + 14 + 30, my - 8);
  ctx.arc(mx + 14, my - 8, 30, 0, Math.PI * 2);
  ctx.fill("evenodd");
  ctx.restore();
  for (const dx of [-0.05, 0, 0.05]) {
    const [dxp, dyp] = toCanvas(dx, 0.45);
    ctx.beginPath();
    ctx.arc(dxp, dyp, 5, 0, Math.PI * 2);
    ctx.fill();
  }
};

function paintFace(ctx: CanvasRenderingContext2D) {
  // Gofun ground with a warm falloff toward the edges.
  const ground = ctx.createRadialGradient(TEX / 2, TEX * 0.48, TEX * 0.1, TEX / 2, TEX * 0.5, TEX * 0.7);
  ground.addColorStop(0, "#f7f2e8");
  ground.addColorStop(0.65, "#e8dfcf");
  ground.addColorStop(1, "#c9bca5");
  ctx.fillStyle = ground;
  ctx.fillRect(0, 0, TEX, TEX);

  // Fine speckle so the white reads as layered shell, not plastic.
  const speckle = ctx.getImageData(0, 0, TEX, TEX);
  let seed = 7;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
  for (let i = 0; i < speckle.data.length; i += 4) {
    const n = (rand() - 0.5) * 10;
    speckle.data[i] += n;
    speckle.data[i + 1] += n;
    speckle.data[i + 2] += n;
  }
  ctx.putImageData(speckle, 0, 0);

  // Centre-parted hair, inked strand by strand.
  ctx.fillStyle = "#15111c";
  for (const side of [-1, 1]) {
    path(ctx, [
      [0, 1.2],
      ...curvePoints([
        [side * 0.02, 1.18],
        [side * 0.3, 1.1],
        [side * 0.6, 0.92],
        [side * 0.8, 0.6],
      ]),
      ...curvePoints([
        [side * 0.8, 0.6],
        [side * 0.5, 0.82],
        [side * 0.22, 0.9],
        [side * 0.01, 0.92],
      ]),
    ]);
    ctx.fill();
  }
  ctx.strokeStyle = "#15111c";
  ctx.lineWidth = 1.4;
  for (let k = 0; k < 16; k++) {
    for (const side of [-1, 1]) {
      const t = k / 15;
      path(
        ctx,
        curvePoints([
          [side * 0.01, 0.92],
          [side * (0.2 + t * 0.15), 0.88 - t * 0.06],
          [side * (0.45 + t * 0.2), 0.78 - t * 0.16],
          [side * (0.62 + t * 0.18), 0.6 - t * 0.12],
        ]),
        false,
      );
      ctx.stroke();
    }
  }

  // Hikimayu: soft painted brows high on the forehead.
  ctx.save();
  ctx.filter = "blur(10px)";
  ctx.fillStyle = "rgba(52, 40, 82, 0.92)";
  for (const side of [-1, 1]) {
    const [bx, by] = toCanvas(side * 0.3, 0.6);
    ctx.beginPath();
    ctx.ellipse(bx, by, 58, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Lavender at the cheeks.
  ctx.fillStyle = "rgba(150, 128, 220, 0.26)";
  for (const side of [-1, 1]) {
    const [cx, cy] = toCanvas(side * 0.44, -0.24);
    ctx.beginPath();
    ctx.ellipse(cx, cy, 80, 56, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Ink liner around the eye openings.
  ctx.strokeStyle = "#15111c";
  ctx.lineWidth = 9;
  for (const side of [-1, 1]) {
    const pts: Array<[number, number]> = [];
    for (let k = 0; k <= 48; k++) {
      const a = (k / 48) * Math.PI * 2;
      const dx = Math.cos(a) * 0.14;
      const dy = Math.sin(a) * 0.048 * (1 - (dx / 0.14) ** 2 * 0.6) + 0.13 + side * dx * 0.14;
      pts.push([side * 0.34 + dx, dy]);
    }
    path(ctx, pts);
    ctx.stroke();
  }

  paintGoldAndMarks(ctx, "#c9a35a");

  // Violet flame cores inside the gold.
  ctx.fillStyle = "#5b3f8c";
  for (const side of [-1, 1]) {
    path(ctx, [
      ...curvePoints([
        [side * 0.5, 0.24],
        [side * 0.57, 0.36],
        [side * 0.6, 0.52],
      ]),
      ...curvePoints([
        [side * 0.6, 0.52],
        [side * 0.54, 0.38],
        [side * 0.49, 0.27],
      ]),
    ]);
    ctx.fill();
  }

  // Lips: small violet bloom with a dark centre line.
  ctx.fillStyle = "#5b3f8c";
  path(ctx, [
    ...curvePoints([
      [-0.12, -0.72],
      [0, -0.67],
      [0.12, -0.72],
    ]),
    ...curvePoints([
      [0.12, -0.72],
      [0, -0.8],
      [-0.12, -0.72],
    ]),
  ]);
  ctx.fill();
  ctx.strokeStyle = "#15111c";
  ctx.lineWidth = 4;
  path(
    ctx,
    curvePoints([
      [-0.1, -0.725],
      [0, -0.718],
      [0.1, -0.725],
    ]),
    false,
  );
  ctx.stroke();
}

export function buildMaskTextures() {
  const color = document.createElement("canvas");
  color.width = color.height = TEX;
  paintFace(color.getContext("2d")!);

  // Metalness map: white only where gold leaf sits.
  const metal = document.createElement("canvas");
  metal.width = metal.height = TEX;
  const mctx = metal.getContext("2d")!;
  mctx.fillStyle = "#000";
  mctx.fillRect(0, 0, TEX, TEX);
  paintGoldAndMarks(mctx, "#fff");

  // Roughness: gold is polished, gofun is satin.
  const rough = document.createElement("canvas");
  rough.width = rough.height = TEX;
  const rctx = rough.getContext("2d")!;
  rctx.fillStyle = "#8c8c8c";
  rctx.fillRect(0, 0, TEX, TEX);
  paintGoldAndMarks(rctx, "#3a3a3a");

  const map = new CanvasTexture(color);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  const metalnessMap = new CanvasTexture(metal);
  const roughnessMap = new CanvasTexture(rough);
  return { map, metalnessMap, roughnessMap };
}
