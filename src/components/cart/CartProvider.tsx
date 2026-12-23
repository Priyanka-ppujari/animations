"use client";

import {
  createContext,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { z } from "zod";

export const cartItemSchema = z.object({
  slug: z.string(),
  name: z.string(),
  priceCents: z.number().int(),
  color: z.string(),
  size: z.number().int(),
  quantity: z.number().int().min(1).max(10),
});

export type CartItem = z.infer<typeof cartItemSchema>;

type CartContextValue = {
  items: CartItem[];
  count: number;
  subtotalCents: number;
  addItem: (item: Omit<CartItem, "quantity">, quantity?: number) => void;
  updateQuantity: (slug: string, size: number, quantity: number) => void;
  removeItem: (slug: string, size: number) => void;
  clear: () => void;
};

const STORAGE_KEY = "stridelab-cart";
const EMPTY = "[]";
const listeners = new Set<() => void>();

// The bag lives in localStorage: it is per-browser state, not account data.
// Prices shown here are only a preview; the server recalculates on checkout.
function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function readStorage() {
  try {
    return window.localStorage.getItem(STORAGE_KEY) ?? EMPTY;
  } catch {
    // Storage can be blocked (private mode, disabled cookies); fall back to an empty bag.
    return EMPTY;
  }
}

function parseItems(raw: string): CartItem[] {
  try {
    const parsed = z.array(cartItemSchema).safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : [];
  } catch {
    return [];
  }
}

function writeItems(items: CartItem[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore write failures; the in-memory store still notifies listeners below.
  }
  listeners.forEach((listener) => listener());
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const raw = useSyncExternalStore(subscribe, readStorage, () => EMPTY);
  const items = useMemo(() => parseItems(raw), [raw]);

  const value = useMemo<CartContextValue>(() => {
    const same = (item: CartItem, slug: string, size: number) =>
      item.slug === slug && item.size === size;

    return {
      items,
      count: items.reduce((total, item) => total + item.quantity, 0),
      subtotalCents: items.reduce((total, item) => total + item.priceCents * item.quantity, 0),
      addItem(item, quantity = 1) {
        const existing = items.find((line) => same(line, item.slug, item.size));
        writeItems(
          existing
            ? items.map((line) =>
                line === existing
                  ? { ...line, quantity: Math.min(10, line.quantity + quantity) }
                  : line,
              )
            : [...items, { ...item, quantity }],
        );
      },
      updateQuantity(slug, size, quantity) {
        writeItems(
          quantity < 1
            ? items.filter((line) => !same(line, slug, size))
            : items.map((line) => (same(line, slug, size) ? { ...line, quantity } : line)),
        );
      },
      removeItem(slug, size) {
        writeItems(items.filter((line) => !same(line, slug, size)));
      },
      clear() {
        writeItems([]);
      },
    };
  }, [items]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used inside <CartProvider>");
  }
  return context;
}
