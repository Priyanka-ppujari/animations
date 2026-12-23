import fs from "node:fs";
import path from "node:path";

// Folders inside the extracted archive. Both sets share the same Category / SubCategory / Brand tree.
export const PRACTICE_SETS = {
  square: path.join("ut-zap50k-images-square", "ut-zap50k-images-square"),
  full: path.join("ut-zap50k-images", "ut-zap50k-images"),
} as const;
export type PracticeSet = keyof typeof PRACTICE_SETS;

export type ShoeMeta = Record<string, string>;

const PAGE_SIZE = 120;

export function isArchiveConfigured() {
  return Boolean(process.env.ZAPPOS_ARCHIVE_DIR);
}

function archiveRoot(): string {
  const dir = process.env.ZAPPOS_ARCHIVE_DIR;
  if (!dir) throw new Error("ZAPPOS_ARCHIVE_DIR is not set");
  return dir;
}

// Resolves a path inside a set and refuses anything that escapes it.
export function resolveInSet(set: PracticeSet, relPath: string): string | null {
  const root = path.resolve(archiveRoot(), PRACTICE_SETS[set]);
  const target = path.resolve(root, relPath);
  return target === root || target.startsWith(root + path.sep) ? target : null;
}

export function browse(set: PracticeSet, relDir: string, requestedPage: number) {
  const dir = resolveInSet(set, relDir);
  if (!dir || !fs.statSync(dir, { throwIfNoEntry: false })?.isDirectory()) return null;

  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const folders = entries
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  const images = entries
    .filter((entry) => entry.isFile() && entry.name.toLowerCase().endsWith(".jpg"))
    .map((entry) => entry.name)
    .sort();

  const pages = Math.max(1, Math.ceil(images.length / PAGE_SIZE));
  const page = Math.min(Math.max(1, requestedPage), pages);

  return {
    folders,
    images: images.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    total: images.length,
    page,
    pages,
  };
}

// Minimal CSV parser that handles quoted fields, which the metadata file uses.
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        field += ch;
      }
    } else if (ch === '"') {
      quoted = true;
    } else if (ch === ",") {
      row.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else {
      field += ch;
    }
  }
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

// Loaded once per server process. Keyed by CID such as "100627-72".
let metadataByCid: Map<string, ShoeMeta> | null = null;

function loadMetadata(): Map<string, ShoeMeta> {
  if (metadataByCid) return metadataByCid;

  const csvPath = path.join(archiveRoot(), "ut-zap50k-data", "ut-zap50k-data", "meta-data.csv");
  const [header, ...rows] = parseCsv(fs.readFileSync(csvPath, "utf8"));
  const map = new Map<string, ShoeMeta>();

  for (const row of rows) {
    if (row.length !== header.length) continue;
    const meta: ShoeMeta = {};
    header.forEach((key, index) => {
      if (row[index]) meta[key] = row[index];
    });
    if (meta.CID) map.set(meta.CID, meta);
  }

  metadataByCid = map;
  return map;
}

export type DatasetPair = { category: string; subCategory: string; count: number };

// Totals from the metadata file, for the overview at the top of the practice browser.
export function datasetSummary() {
  const rows = [...loadMetadata().values()];
  const pairs = new Map<string, DatasetPair>();
  const genders = new Map<string, number>();

  for (const row of rows) {
    const category = row.Category ?? "Unknown";
    const subCategory = row.SubCategory ?? "Unknown";
    const key = `${category}/${subCategory}`;
    const pair = pairs.get(key) ?? { category, subCategory, count: 0 };
    pair.count++;
    pairs.set(key, pair);

    const gender = row.Gender ?? "Unknown";
    genders.set(gender, (genders.get(gender) ?? 0) + 1);
  }

  return {
    shoes: rows.length,
    pairs: [...pairs.values()].sort((a, b) => b.count - a.count).slice(0, 24),
    genders: [...genders.entries()].sort((a, b) => b[1] - a[1]),
  };
}

// Image files are named productId.colourId.jpg, and their CID is productId-colourId.
export function metadataForFile(relFile: string): ShoeMeta | null {
  const [productId, colourId, ...rest] = path.basename(relFile, ".jpg").split(".");
  if (!productId || !colourId || rest.length) return null;
  return loadMetadata().get(`${productId}-${colourId}`) ?? null;
}
