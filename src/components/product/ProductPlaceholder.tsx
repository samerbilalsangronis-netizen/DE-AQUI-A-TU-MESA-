import { readableOn, withAlpha } from "@/lib/colors";
import { cn } from "@/lib/utils";

/**
 * Placeholder elegante mientras no existe la foto real del producto:
 * círculo con el color del producto, su inicial y un brillo suave.
 */
export function ProductPlaceholder({
  name,
  color,
  className,
}: {
  name: string;
  color: string;
  className?: string;
}) {
  const initial = name.replace(/^(la|el|los|las)\s+/i, "").charAt(0).toUpperCase();
  return (
    <div
      className={cn("relative grid aspect-square place-items-center overflow-hidden rounded-full", className)}
      style={{
        background: `radial-gradient(circle at 30% 25%, ${withAlpha("#ffffff", 0.35)}, transparent 45%), ${color}`,
        boxShadow: `inset 0 -12px 30px ${withAlpha("#000000", 0.25)}, 0 20px 50px -20px ${withAlpha(color, 0.8)}`,
      }}
      role="img"
      aria-label={`${name} (imagen pendiente)`}
    >
      <span className="display select-none text-[min(40cqw,5rem)]" style={{ color: readableOn(color) }}>
        {initial}
      </span>
    </div>
  );
}
