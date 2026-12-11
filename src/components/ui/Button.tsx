import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "brand" | "ghost" | "outline" | "danger";
type Size = "md" | "lg";

const variants: Record<Variant, string> = {
  brand: "bg-brand text-on-brand hover:brightness-110",
  ghost: "bg-cream/5 text-cream hover:bg-cream/10",
  outline: "border border-line text-cream hover:bg-cream/5",
  danger: "bg-danger text-white hover:brightness-110",
};
const sizes: Record<Size, string> = {
  md: "h-12 px-5 text-[15px]",
  lg: "h-14 px-6 text-base",
};

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

/** Botón táctil (mín. 48 px) con efecto de presión. */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { className, variant = "brand", size = "md", ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      className={cn(
        "pressable inline-flex items-center justify-center gap-2 rounded-full font-bold transition-[filter,background-color] disabled:pointer-events-none disabled:opacity-50",
        variants[variant],
        sizes[size],
        className,
      )}
      {...props}
    />
  );
});
