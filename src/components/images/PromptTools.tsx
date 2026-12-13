"use client";
import { Check, Copy, Sparkles } from "lucide-react";
import { useState } from "react";
import { ingredient } from "@/config/ingredients";
import { epicHeroPrompt, improvePrompt, ingredientImagePrompt, masterPrompt, productImagePrompt, type LightingMood } from "@/lib/imagePrompt";
import type { FloatingElement } from "@/types/domain";
import { cn } from "@/lib/utils";

export interface PromptProduct {
  name: string;
  description: string | null;
  product_type: string | null;
  bg_color: string;
  floating_elements?: FloatingElement[];
  is_featured?: boolean;
}

export async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const t = document.createElement("textarea");
    t.value = text;
    t.style.position = "fixed";
    t.style.opacity = "0";
    document.body.appendChild(t);
    t.select();
    document.execCommand("copy");
    t.remove();
  }
}

export function CopyButton({
  text,
  label,
  onCopied,
  primary,
  className,
}: {
  text: string;
  label: string;
  onCopied?: () => void;
  primary?: boolean;
  className?: string;
}) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        await copyText(text);
        setDone(true);
        onCopied?.();
        setTimeout(() => setDone(false), 1800);
      }}
      className={cn(
        "pressable flex h-10 items-center gap-1.5 rounded-full px-3.5 text-sm font-bold",
        primary ? "bg-brand text-on-brand" : "bg-cream/5 text-cream",
        className,
      )}
    >
      {done ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
      {done ? "Copiado" : label}
    </button>
  );
}

const input = (p: PromptProduct) => ({
  name: p.name,
  description: p.description,
  productType: p.product_type,
  bgColor: p.bg_color,
  floating: (p.floating_elements ?? []).map((f) => f.key),
});

/** El prompt que se guarda en el producto: crear desde cero (o mejorar si ya hay foto). */
export const mainPrompt = (p: PromptProduct, hasPhoto = false) => (hasPhoto ? improvePrompt(input(p)) : productImagePrompt(input(p)));

/** Bloque "Foto con ChatGPT": pasos + botones para copiar cada prompt. */
export function PromptTools({
  product,
  businessName,
  mood,
  onPromptCopied,
}: {
  product: PromptProduct;
  businessName: string;
  mood?: LightingMood;
  onPromptCopied?: (prompt: string) => void;
}) {
  const main = mainPrompt(product);
  const floats = product.floating_elements ?? [];
  return (
    <div className="space-y-3 rounded-2xl bg-ink p-4">
      <p className="flex items-center gap-2 font-extrabold">
        <Sparkles className="h-4 w-4 text-brand" /> Foto con ChatGPT
      </p>
      <ol className="list-decimal space-y-1 pl-5 text-xs text-muted">
        <li>Abre un chat nuevo en ChatGPT (uno solo para todo el negocio) y pega el mensaje inicial.</li>
        <li>Pega el prompt del producto. Si tienes la foto real del menú, adjúntala: queda más fiel.</li>
        <li>Descarga la imagen y súbela aquí: el fondo azul o blanco se quita solo.</li>
      </ol>
      <div className="flex flex-wrap gap-2">
        <CopyButton text={masterPrompt(businessName, mood)} label="Mensaje inicial" />
        <CopyButton text={main} label="Prompt del producto" primary onCopied={() => onPromptCopied?.(main)} />
        <CopyButton text={improvePrompt(input(product))} label="Mejorar foto real" />
        {product.is_featured && <CopyButton text={epicHeroPrompt(input(product))} label="Versión épica (portada)" />}
      </div>
      {floats.length > 0 && (
        <div>
          <p className="mb-1.5 text-xs font-semibold text-muted">Ingredientes flotantes (uno por imagen)</p>
          <div className="flex flex-wrap gap-1.5">
            {floats.map((f) => (
              <CopyButton key={f.key} text={ingredientImagePrompt(f.key)} label={`${ingredient(f.key).emoji} ${f.label || ingredient(f.key).label}`} className="h-9 text-xs" />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
