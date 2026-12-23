import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { SEED_PRODUCTS } from "./seed";

// Kept on globalThis so dev-mode hot reloads reuse one connection.
const globalForDb = globalThis as unknown as { stridelabDb?: DatabaseSync };

function createTables(db: DatabaseSync) {
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      tagline TEXT NOT NULL,
      description TEXT NOT NULL,
      price_cents INTEGER NOT NULL,
      upper_color TEXT NOT NULL,
      accent_color TEXT NOT NULL,
      sole_color TEXT NOT NULL,
      sizes TEXT NOT NULL,
      featured INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      email TEXT NOT NULL,
      address TEXT NOT NULL,
      total_cents INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'placed',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id TEXT NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
      product_id INTEGER NOT NULL REFERENCES products(id),
      size INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      unit_price_cents INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS subscribers (
      email TEXT PRIMARY KEY,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS reviews (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
      author TEXT NOT NULL,
      rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'CUSTOMER' CHECK (role IN ('CUSTOMER', 'ADMIN')),
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Only the SHA-256 of a session token is stored, so a leaked database cannot be used to sign in.
    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires_at INTEGER NOT NULL
    );
  `);

  // Databases created before product details existed get the column added in place.
  const columns = db.prepare("PRAGMA table_info(products)").all() as { name: string }[];
  if (!columns.some((column) => column.name === "details")) {
    db.exec("ALTER TABLE products ADD COLUMN details TEXT");
  }
}

// Seeding is idempotent: it inserts missing products and fills in missing details
// or reviews, but never overwrites data that is already in the database.
function seedCatalogue(db: DatabaseSync) {
  transaction(db, () => {
    const insertProduct = db.prepare(`
      INSERT OR IGNORE INTO products
        (slug, name, tagline, description, price_cents, upper_color, accent_color, sole_color, sizes, featured, details)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const setDetails = db.prepare("UPDATE products SET details = ? WHERE slug = ? AND details IS NULL");
    const findProduct = db.prepare("SELECT id FROM products WHERE slug = ?");
    const countReviews = db.prepare("SELECT COUNT(*) AS count FROM reviews WHERE product_id = ?");
    const insertReview = db.prepare(
      "INSERT INTO reviews (product_id, author, rating, title, body) VALUES (?, ?, ?, ?, ?)",
    );

    for (const p of SEED_PRODUCTS) {
      const details = JSON.stringify(p.details);
      insertProduct.run(
        p.slug,
        p.name,
        p.tagline,
        p.description,
        p.priceCents,
        p.upperColor,
        p.accentColor,
        p.soleColor,
        JSON.stringify(p.sizes),
        p.featured ? 1 : 0,
        details,
      );
      setDetails.run(details, p.slug);

      const product = findProduct.get(p.slug) as { id: number } | undefined;
      if (!product) continue;
      const { count } = countReviews.get(product.id) as { count: number };
      if (count === 0) {
        for (const review of p.reviews) {
          insertReview.run(product.id, review.author, review.rating, review.title, review.body);
        }
      }
    }
  });
}

function createDatabase() {
  const dir = path.join(process.cwd(), "data");
  mkdirSync(dir, { recursive: true });

  const db = new DatabaseSync(path.join(dir, "stridelab.db"));
  createTables(db);
  seedCatalogue(db);
  return db;
}

export function getDb() {
  globalForDb.stridelabDb ??= createDatabase();
  return globalForDb.stridelabDb;
}

export function transaction<T>(db: DatabaseSync, fn: () => T): T {
  db.exec("BEGIN");
  try {
    const result = fn();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}
