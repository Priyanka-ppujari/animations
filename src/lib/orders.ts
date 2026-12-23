import { randomUUID } from "node:crypto";
import { getDb, transaction } from "./db";
import { getProductBySlug, type Product } from "./products";
import type { OrderInput } from "./schemas";

export type CreateOrderResult = { ok: true; id: string } | { ok: false; error: string };

export type Order = {
  id: string;
  customerName: string;
  email: string;
  address: string;
  totalCents: number;
  status: string;
  createdAt: string;
  items: { name: string; slug: string; size: number; quantity: number; unitPriceCents: number }[];
};

type OrderRow = {
  id: string;
  customer_name: string;
  email: string;
  address: string;
  total_cents: number;
  status: string;
  created_at: string;
};

type OrderItemRow = {
  name: string;
  slug: string;
  size: number;
  quantity: number;
  unit_price_cents: number;
};

// Prices are always read from the database here, never trusted from the client.
export function createOrder(input: OrderInput): CreateOrderResult {
  const lines: { product: Product; size: number; quantity: number }[] = [];

  for (const item of input.items) {
    const product = getProductBySlug(item.slug);
    if (!product) {
      return { ok: false, error: `Unknown product: ${item.slug}` };
    }
    if (!product.sizes.includes(item.size)) {
      return { ok: false, error: `${product.name} is not available in size ${item.size}` };
    }
    lines.push({ product, size: item.size, quantity: item.quantity });
  }

  const totalCents = lines.reduce((sum, line) => sum + line.product.priceCents * line.quantity, 0);
  const id = randomUUID();
  const db = getDb();

  transaction(db, () => {
    db.prepare(
      "INSERT INTO orders (id, customer_name, email, address, total_cents) VALUES (?, ?, ?, ?, ?)",
    ).run(id, input.customerName, input.email, input.address, totalCents);

    const insertItem = db.prepare(
      "INSERT INTO order_items (order_id, product_id, size, quantity, unit_price_cents) VALUES (?, ?, ?, ?, ?)",
    );
    for (const line of lines) {
      insertItem.run(id, line.product.id, line.size, line.quantity, line.product.priceCents);
    }
  });

  return { ok: true, id };
}

export function getOrder(id: string): Order | null {
  const db = getDb();
  const row = db.prepare("SELECT * FROM orders WHERE id = ?").get(id) as OrderRow | undefined;
  if (!row) return null;

  const items = db
    .prepare(
      `SELECT p.name, p.slug, oi.size, oi.quantity, oi.unit_price_cents
       FROM order_items oi
       JOIN products p ON p.id = oi.product_id
       WHERE oi.order_id = ?
       ORDER BY oi.id`,
    )
    .all(id) as unknown as OrderItemRow[];

  return {
    id: row.id,
    customerName: row.customer_name,
    email: row.email,
    address: row.address,
    totalCents: row.total_cents,
    status: row.status,
    createdAt: row.created_at,
    items: items.map((item) => ({
      name: item.name,
      slug: item.slug,
      size: item.size,
      quantity: item.quantity,
      unitPriceCents: item.unit_price_cents,
    })),
  };
}
