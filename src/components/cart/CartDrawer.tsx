"use client";
import { Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import { ProductArt } from "@/components/hero/ProductArt";
import { Sheet } from "@/components/ui/Sheet";
import { formatPrice } from "@/lib/format";
import { cartSubtotal, unitPrice, useCart } from "@/stores/cart";

/** Panel del pedido: lateral en escritorio, bottom sheet en móvil. */
export function CartDrawer() {
  const { items, business, isOpen, close, setQuantity, remove } = useCart();
  const subtotal = cartSubtotal(items);

  return (
    <Sheet
      open={isOpen}
      onClose={close}
      title="Tu pedido"
      footer={
        items.length > 0 && business ? (
          <div className="space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-muted">Subtotal</span>
              <span className="text-2xl font-extrabold">{formatPrice(subtotal)}</span>
            </div>
            <p className="text-xs text-muted">El envío se calcula según tu zona.</p>
            <Link
              href={`/${business.slug}/pedido`}
              onClick={close}
              className="pressable flex h-14 w-full items-center justify-center rounded-full bg-terracotta text-base font-extrabold text-ink"
            >
              Continuar · {formatPrice(subtotal)}
            </Link>
          </div>
        ) : null
      }
    >
      {items.length === 0 || !business ? (
        <div className="grid place-items-center py-16 text-center">
          <ShoppingBag className="h-12 w-12 text-muted" />
          <p className="mt-4 font-bold">Tu pedido está vacío</p>
          <p className="mt-1 text-sm text-muted">Agrega algo rico para empezar.</p>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm text-muted">
            De <span className="font-bold text-cream">{business.name}</span>
          </p>
          <ul className="space-y-3">
            {items.map((i) => (
              <li key={i.key} className="flex gap-3 rounded-2xl bg-ink p-3">
                <div className="relative h-16 w-16 shrink-0 rounded-xl" style={{ backgroundColor: i.color }}>
                  <div className="absolute inset-1.5">
                    <ProductArt src={i.imageUrl} emoji={i.emoji} alt="" sizes="64px" />
                  </div>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-extrabold leading-tight">{i.name}</p>
                    <p className="shrink-0 font-bold">{formatPrice(unitPrice(i) * i.quantity)}</p>
                  </div>
                  {i.options.length > 0 && <p className="mt-0.5 text-xs text-muted">{i.options.map((o) => o.name).join(" · ")}</p>}
                  {i.notes && <p className="mt-0.5 text-xs italic text-muted">“{i.notes}”</p>}
                  <div className="mt-2 flex items-center gap-1">
                    <button type="button" aria-label="Menos" onClick={() => setQuantity(i.key, i.quantity - 1)} className="pressable grid h-9 w-9 place-items-center rounded-full bg-cream/5">
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-7 text-center font-extrabold tabular-nums">{i.quantity}</span>
                    <button type="button" aria-label="Más" onClick={() => setQuantity(i.key, i.quantity + 1)} className="pressable grid h-9 w-9 place-items-center rounded-full bg-cream/5">
                      <Plus className="h-4 w-4" />
                    </button>
                    <button type="button" aria-label="Quitar" onClick={() => remove(i.key)} className="pressable ml-auto grid h-9 w-9 place-items-center rounded-full text-muted hover:text-danger">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </Sheet>
  );
}
