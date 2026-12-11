import type { CSSProperties } from "react";
import type { BusinessTheme as Theme } from "@/types/domain";
import { readableOn } from "@/lib/colors";

/** Variables CSS de la marca de un negocio, para aplicarlas en cualquier contenedor. */
export function themeStyle(theme: Theme): CSSProperties {
  return {
    "--brand-primary": theme.primary,
    "--brand-secondary": theme.secondary,
    "--brand-accent": theme.accent,
    "--brand-background": theme.background,
    "--brand-text": theme.text,
    "--brand-on-primary": readableOn(theme.primary),
  } as CSSProperties;
}

/** Envuelve una sección con el tema del negocio (toda la página toma sus colores). */
export function BusinessTheme({
  theme,
  children,
  className,
}: {
  theme: Theme;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div style={themeStyle(theme)} className={className}>
      {children}
    </div>
  );
}
