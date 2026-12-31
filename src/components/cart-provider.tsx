"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import type { Product, ProductVariant } from "@/data/catalog-schema";
import { productPrice } from "@/lib/money";
import { trackMetaAddToCart } from "@/lib/analytics";

type CartLine = { product: Product; quantity: number; variantSelections?: ProductVariant[]; variant?: ProductVariant };
type CartContextValue = { lines: CartLine[]; count: number; total: number; add: (product: Product, variants?: ProductVariant | ProductVariant[], quantity?: number) => void; remove: (productId: string, variantIds?: string[]) => void; clear: () => void };
const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "ollits-cart";

function selectionIds(line: CartLine) { return (line.variantSelections || (line.variant ? [line.variant] : [])).map((variant) => variant.id).sort().join('|'); }
function normalizeSelections(variants?: ProductVariant | ProductVariant[]) { return variants ? (Array.isArray(variants) ? variants : [variants]) : []; }

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  useEffect(() => { try { const stored = window.localStorage.getItem(STORAGE_KEY); if (stored) setLines(JSON.parse(stored) as CartLine[]); } catch {} }, []);
  useEffect(() => { try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines)); } catch {} }, [lines]);

  const add = (product: Product, variants?: ProductVariant | ProductVariant[], requestedQuantity = 1) => {
    if (!product.available) return;
    const quantity = Math.max(1, Math.floor(requestedQuantity));
    const selections = normalizeSelections(variants);
    setLines((current) => {
      const key = selections.map((variant) => variant.id).sort().join('|');
      const existing = current.find((line) => line.product.id === product.id && selectionIds(line) === key);
      const stockLimit = selections.length > 0 ? Math.min(...selections.map((variant) => variant.stock ?? Infinity)) : (product.stock ?? Infinity);
      const safeLimit = Number.isFinite(stockLimit) ? Math.max(1, stockLimit) : Infinity;
      if (existing) return current.map((line) => line.product.id === product.id && selectionIds(line) === key ? { ...line, quantity: Math.min(safeLimit, line.quantity + quantity) } : line);
      return [...current, { product, variantSelections: selections, quantity: Math.min(safeLimit, quantity) }];
    });
    trackMetaAddToCart({ id: product.id, quantity, itemPrice: productPrice(product), name: product.name, category: product.category });
  };

  const remove = (productId: string, variantIds: string[] = []) => {
    const key = variantIds.slice().sort().join('|');
    setLines((current) => current.map((line) => line.product.id === productId && selectionIds(line) === key ? { ...line, quantity: line.quantity - 1 } : line).filter((line) => line.quantity > 0));
  };
  const clear = () => setLines([]);
  const count = useMemo(() => lines.reduce((sum, line) => sum + line.quantity, 0), [lines]);
  const total = useMemo(() => lines.reduce((sum, line) => sum + productPrice(line.product) * line.quantity, 0), [lines]);
  const value = useMemo(() => ({ lines, count, total, add, remove, clear }), [lines, count, total]);
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
export function useCart() { const context = useContext(CartContext); if (!context) throw new Error("useCart must be used within CartProvider"); return context; }
export type { CartLine };
