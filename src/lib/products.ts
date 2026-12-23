import fs from "node:fs";
import path from "node:path";
import { getDb } from "./db";
import type { ProductDetails } from "./seed";

export type Review = {
  id: number;
  author: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
};

export type Product = {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  priceCents: number;
  upperColor: string;
  accentColor: string;
  soleColor: string;
  sizes: number[];
  featured: boolean;
  details: ProductDetails | null;
  // Path to a real photo in public/images/products, or null to fall back to the 3D model.
  photo: string | null;
  rating: { average: number | null; count: number };
};

type ProductRow = {
  id: number;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  price_cents: number;
  upper_color: string;
  accent_color: string;
  sole_color: string;
  sizes: string;
  featured: number;
  details: string | null;
  review_average: number | null;
  review_count: number;
};

const PHOTO_DIR = path.join(process.cwd(), "public", "images", "products");

function photoFor(slug: string) {
  return fs.existsSync(path.join(PHOTO_DIR, `${slug}.jpg`)) ? `/images/products/${slug}.jpg` : null;
}

function toProduct(row: ProductRow): Product {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    priceCents: row.price_cents,
    upperColor: row.upper_color,
    accentColor: row.accent_color,
    soleColor: row.sole_color,
    sizes: JSON.parse(row.sizes) as number[],
    featured: row.featured === 1,
    details: row.details ? (JSON.parse(row.details) as ProductDetails) : null,
    photo: photoFor(row.slug),
    rating: {
      average: row.review_average === null ? null : Math.round(row.review_average * 10) / 10,
      count: row.review_count,
    },
  };
}

const SELECT_PRODUCTS = `
  SELECT p.*,
    (SELECT AVG(rating) FROM reviews r WHERE r.product_id = p.id) AS review_average,
    (SELECT COUNT(*) FROM reviews r WHERE r.product_id = p.id) AS review_count
  FROM products p
`;

export function listProducts({ featuredOnly = false }: { featuredOnly?: boolean } = {}): Product[] {
  const where = featuredOnly ? "WHERE p.featured = 1" : "";
  const rows = getDb()
    .prepare(`${SELECT_PRODUCTS} ${where} ORDER BY p.id`)
    .all() as unknown as ProductRow[];
  return rows.map(toProduct);
}

export function getProductBySlug(slug: string): Product | null {
  const row = getDb()
    .prepare(`${SELECT_PRODUCTS} WHERE p.slug = ?`)
    .get(slug) as ProductRow | undefined;
  return row ? toProduct(row) : null;
}

export function getLatestReviews(limit = 3): (Review & { productName: string; productSlug: string })[] {
  const rows = getDb()
    .prepare(
      `SELECT r.id, r.author, r.rating, r.title, r.body, r.created_at, p.name AS product_name, p.slug AS product_slug
       FROM reviews r JOIN products p ON p.id = r.product_id
       WHERE r.rating >= 4
       ORDER BY r.id DESC LIMIT ?`,
    )
    .all(limit) as unknown as {
    id: number;
    author: string;
    rating: number;
    title: string;
    body: string;
    created_at: string;
    product_name: string;
    product_slug: string;
  }[];

  return rows.map((row) => ({
    id: row.id,
    author: row.author,
    rating: row.rating,
    title: row.title,
    body: row.body,
    createdAt: row.created_at,
    productName: row.product_name,
    productSlug: row.product_slug,
  }));
}

export function getCatalogueStats() {
  const row = getDb()
    .prepare(
      `SELECT
         (SELECT COUNT(*) FROM products) AS products,
         (SELECT COUNT(*) FROM reviews) AS reviews,
         (SELECT AVG(rating) FROM reviews) AS average_rating`,
    )
    .get() as { products: number; reviews: number; average_rating: number | null };

  return {
    products: row.products,
    reviews: row.reviews,
    averageRating: row.average_rating === null ? null : Math.round(row.average_rating * 10) / 10,
  };
}

export function getReviews(productId: number): Review[] {
  const rows = getDb()
    .prepare("SELECT id, author, rating, title, body, created_at FROM reviews WHERE product_id = ? ORDER BY id DESC")
    .all(productId) as unknown as {
    id: number;
    author: string;
    rating: number;
    title: string;
    body: string;
    created_at: string;
  }[];

  return rows.map((row) => ({
    id: row.id,
    author: row.author,
    rating: row.rating,
    title: row.title,
    body: row.body,
    createdAt: row.created_at,
  }));
}
