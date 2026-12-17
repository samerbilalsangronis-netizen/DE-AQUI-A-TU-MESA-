"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/** Pedidos hechos desde este teléfono (para "Mis pedidos" sin tener cuenta) */
export interface MyOrder {
  code: string;
  token: string;
  businessName: string;
  businessSlug: string;
  color: string;
  total: number;
  itemsCount: number;
  createdAt: string;
}

interface MyOrdersState {
  orders: MyOrder[];
  add: (o: MyOrder) => void;
  remove: (code: string) => void;
  /** Agrega varios (los de la cuenta) sin duplicar, del más nuevo al más viejo */
  merge: (list: MyOrder[]) => void;
  clearAll: () => void;
}

export const useMyOrders = create<MyOrdersState>()(
  persist(
    (set) => ({
      orders: [],
      add: (o) => set((s) => ({ orders: [o, ...s.orders.filter((x) => x.code !== o.code)].slice(0, 50) })),
      remove: (code) => set((s) => ({ orders: s.orders.filter((x) => x.code !== code) })),
      merge: (list) =>
        set((s) => {
          const byCode = new Map(s.orders.map((o) => [o.code, o]));
          for (const o of list) if (!byCode.has(o.code)) byCode.set(o.code, o);
          return { orders: [...byCode.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 50) };
        }),
      clearAll: () => set({ orders: [] }),
    }),
    { name: "dam-my-orders", storage: createJSONStorage(() => localStorage) },
  ),
);

/** Datos del cliente para no volver a escribirlos en el próximo pedido */
export interface SavedCustomer {
  name: string;
  phone: string;
  address: string;
  address_reference: string;
  zone_id: string;
}
export const useSavedCustomer = create<{ customer: SavedCustomer | null; save: (c: SavedCustomer) => void; clear: () => void }>()(
  persist((set) => ({ customer: null, save: (customer) => set({ customer }), clear: () => set({ customer: null }) }), {
    name: "dam-customer",
    storage: createJSONStorage(() => localStorage),
  }),
);
