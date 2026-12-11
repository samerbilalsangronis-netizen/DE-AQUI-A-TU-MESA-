import Image from "next/image";
import { emojiSrc } from "@/config/productVisuals";
import { cn } from "@/lib/utils";

/**
 * Imagen del producto: el PNG recortado real si existe; si no, la ilustración
 * provisional (SVG vectorial, nítida a cualquier tamaño).
 */
export function ProductArt({
  src,
  emoji,
  alt,
  sizes,
  priority,
  className,
}: {
  src?: string | null;
  emoji: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  const url = src || emojiSrc(emoji);
  return (
    <Image
      src={url}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      unoptimized={url.endsWith(".svg")}
      draggable={false}
      className={cn("pointer-events-none select-none object-contain", className)}
    />
  );
}
