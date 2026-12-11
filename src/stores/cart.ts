"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export interface CartOption {
  id: string;
  group: string;
  name: string;
  extraPrice: number;
}

export interface CartItem {
  /** producto + opciones + notas: dos líneas iguales se suman */
  key: string;
  productId: string;
  name: string;
  basePrice: number;
  options: CartOption[];
  quantity: number;
  notes?: string;
  color: string;
  imageUrl?: string | null;
  emoji: string;
}

export interface CartBusiness {
  id: string;
  slug: string;
  name: string;
}

export type AddResult = "added" | "conflict";

interface CartState {
  business: CartBusiness | null;
  items: CartItem[];
  isOpen: boolean;
  /** Se incrementa en cada agregado (dispara el rebote del contador) */
  bump: number;
  add: (business: CartBusiness, item: Omit<CartItem, "key">, opts?: { replace?: boolean }) => AddResult;
  setQuantity: (key: string, quantity: number) => void;
  remove: (key: string) => void;
  clear: () => void;
  open: () => void;
  close: () => void;
}

export const unitPrice = (i: Pick<CartItem, "basePrice" | "options">) =>
  i.basePrice + i.options.reduce((s, o) => s + o.extraPrice, 0);

const itemKey = (i: Omit<CartItem, "key">) =>
  [i.productId, ...i.options.map((o) => o.id).sort(), i.notes?.trim() ?? ""].join("|");

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      business: null,
      items: [],
      isOpen: false,
      bump: 0,
      add: (business, item, opts) => {
        const current = get().business;
        // Un pedido = un negocio
        if (current && current.id !== business.id && get().items.length > 0 && !opts?.replace) {
          return "conflict";
        }
        const key = itemKey(item);
        const base = current?.id === business.id ? get().items : [];
        const existing = base.find((i) => i.key === key);
        const items = existing
          ? base.map((i) => (i.key === key ? { ...i, quantity: Math.min(99, i.quantity + item.quantity) } : i))
          : [...base, { ...item, key }];
        set({ business, items, bump: get().bump + 1 });
        return "added";
      },
      setQuantity: (key, quantity) =>
        set((s) => {
          const items =
            quantity <= 0
              ? s.items.filter((i) => i.key !== key)
              : s.items.map((i) => (i.key === key ? { ...i, quantity: Math.min(99, quantity) } : i));
          return { items, business: items.length ? s.business : null };
        }),
      remove: (key) =>
        set((s) => {
          const items = s.items.filter((i) => i.key !== key);
          return { items, business: items.length ? s.business : null };
        }),
      clear: () => set({ items: [], business: null }),
      open: () => set({ isOpen: true }),
      close: () => set({ isOpen: false }),
    }),
    {
      name: "dam-cart",
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ business: s.business, items: s.items }),
    },
  ),
);

export const cartCount = (items: CartItem[]) => items.reduce((s, i) => s + i.quantity, 0);
export const cartSubtotal = (items: CartItem[]) => items.reduce((s, i) => s + unitPrice(i) * i.quantity, 0);
