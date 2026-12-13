"use client";
import { ImagePlus, Loader2 } from "lucide-react";
import { useState } from "react";
import { ProductArt } from "@/components/hero/ProductArt";
import { parseDbError } from "@/lib/errors";
import { kb, METHOD_NOTE, prepareProductImage, type CutoutMethod } from "@/lib/images/process";
import { cn } from "@/lib/utils";

const MAX_INPUT = 15 * 1024 * 1024;

/**
 * Foto del producto sobre su color: elige un archivo, le quita el fondo liso,
 * lo comprime y lo sube. Devuelve la URL con `onChange`.
 */
export function ImagePicker({
  image,
  color,
  emoji,
  onUpload,
  onChange,
  size = "lg",
  compact,
}: {
  image: string | null;
  color: string;
  emoji: string;
  onUpload: (f: File) => Promise<string>;
  onChange: (url: string | null) => void | Promise<void>;
  size?: "md" | "lg";
  /** Sin textos de ayuda (para tarjetas) */
  compact?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState<{ text: string; method?: CutoutMethod; error?: boolean } | null>(null);

  const pick = async (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setNote({ text: "Ese archivo no es una imagen", error: true });
    if (file.size > MAX_INPUT) return setNote({ text: "La imagen pesa más de 15 MB", error: true });
    setBusy(true);
    setNote(null);
    try {
      const prepared = await prepareProductImage(file);
      const url = await onUpload(prepared.file);
      await onChange(url);
      setNote({ text: `${METHOD_NOTE[prepared.method]} · ${kb(prepared.before)} → ${kb(prepared.after)}`, method: prepared.method });
    } catch (e) {
      setNote({ text: parseDbError(e).message, error: true });
    } finally {
      setBusy(false);
    }
  };

  const box = size === "lg" ? "h-28 w-28" : "h-20 w-20";
  return (
    <div className={cn("flex gap-4", compact ? "flex-col items-stretch" : "items-center")}>
      <label
        className={cn("relative shrink-0 cursor-pointer overflow-hidden rounded-3xl", compact ? "aspect-square w-full" : box)}
        style={{ backgroundColor: color }}
      >
        <div className="absolute inset-2">
          <ProductArt src={image} emoji={emoji} alt="" sizes={compact ? "200px" : "112px"} />
        </div>
        {busy && (
          <div className="absolute inset-0 grid place-items-center bg-black/50">
            <Loader2 className="h-6 w-6 animate-spin text-white" />
          </div>
        )}
        <input type="file" accept="image/png,image/webp,image/jpeg" className="sr-only" disabled={busy} onChange={(e) => (pick(e.target.files?.[0]), (e.target.value = ""))} />
      </label>
      <div className="min-w-0 space-y-2">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <label className="pressable flex h-10 cursor-pointer items-center gap-2 rounded-full bg-cream/5 px-4 text-sm font-bold">
            <ImagePlus className="h-4 w-4" /> {image ? "Cambiar foto" : "Subir foto"}
            <input type="file" accept="image/png,image/webp,image/jpeg" className="sr-only" disabled={busy} onChange={(e) => (pick(e.target.files?.[0]), (e.target.value = ""))} />
          </label>
          {image && !busy && (
            <button type="button" onClick={() => (onChange(null), setNote(null))} className="text-xs font-semibold text-muted hover:text-danger">
              Quitar foto
            </button>
          )}
        </div>
        {note ? (
          <p className={cn("max-w-[18rem] text-xs font-semibold", note.error ? "text-danger" : note.method === "none" ? "text-warning" : "text-success")}>{note.text}</p>
        ) : (
          !compact && <p className="max-w-[18rem] text-xs text-muted">PNG sin fondo, o con fondo liso (azul o blanco): se quita solo y se comprime.</p>
        )}
      </div>
    </div>
  );
}
