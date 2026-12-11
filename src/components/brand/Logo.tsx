import { cn } from "@/lib/utils";

/**
 * Logo provisional de "De Aquí a Tu Mesa" (SVG). PLACEHOLDER: reemplazar por
 * /materiales/plataforma/logo.png cuando esté disponible.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={cn("h-9 w-9", className)} aria-hidden="true">
      <rect width="48" height="48" rx="14" fill="var(--terracotta)" />
      {/* plato */}
      <circle cx="24" cy="27" r="12" fill="none" stroke="#F6F1E7" strokeWidth="3" />
      <circle cx="24" cy="27" r="6" fill="#F6F1E7" opacity="0.9" />
      {/* pin de ubicación encima del plato */}
      <path d="M24 4c-4.4 0-8 3.4-8 7.7 0 5.3 8 12.3 8 12.3s8-7 8-12.3C32 7.4 28.4 4 24 4Z" fill="#0F0D0B" />
      <circle cx="24" cy="11.5" r="3" fill="#F2B705" />
    </svg>
  );
}

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      {!compact && (
        <span className="display text-[22px] leading-none text-cream">
          De Aquí <span className="text-terracotta">a Tu Mesa</span>
        </span>
      )}
      <span className="sr-only">De Aquí a Tu Mesa</span>
    </span>
  );
}
