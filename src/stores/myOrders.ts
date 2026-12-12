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
}

export const useMyOrders = create<MyOrdersState>()(
  persist(
    (set) => ({
      orders: [],
      add: (o) => set((s) => ({ orders: [o, ...s.orders.filter((x) => x.code !== o.code)].slice(0, 50) })),
      remove: (code) => set((s) => ({ orders: s.orders.filter((x) => x.code !== code) })),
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
export const useSavedCustomer = create<{ customer: SavedCustomer | null; save: (c: SavedCustomer) => void }>()(
  persist((set) => ({ customer: null, save: (customer) => set({ customer }) }), {
    name: "dam-customer",
    storage: createJSONStorage(() => localStorage),
  }),
);
