import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { LogoMark } from "@/components/brand/Logo";
import { CartPill } from "@/components/cart/CartButton";

/** Barra superior transparente sobre el hero (como en la referencia). Hereda el color de texto del hero. */
export function HeroTopBar({
  title,
  subtitle,
  backHref,
  links = [],
}: {
  title: string;
  subtitle?: string;
  backHref?: string;
  links?: { href: string; label: string }[];
}) {
  return (
    <div className="pt-safe">
      <div className="mx-auto flex h-16 items-center gap-3 px-4 md:h-20 md:px-[4vw]">
        {backHref ? (
          <Link href={backHref} aria-label="Volver" className="pressable grid h-11 w-11 place-items-center rounded-full bg-black/15">
            <ArrowLeft className="h-5 w-5" />
          </Link>
        ) : (
          <LogoMark />
        )}
        <div className="min-w-0 leading-tight">
          <p className="display truncate text-xl md:text-2xl">{title}</p>
          {subtitle && <p className="hidden truncate text-[10px] font-bold uppercase tracking-[0.25em] opacity-70 md:block">{subtitle}</p>}
        </div>
        <nav className="ml-auto hidden items-center gap-6 text-sm font-semibold md:flex">
          {links.map((l) => (
            <a key={l.href} href={l.href} className="opacity-80 transition-opacity hover:opacity-100">
              {l.label}
            </a>
          ))}
        </nav>
        <CartPill className="ml-auto bg-black/20 backdrop-blur md:ml-4" />
      </div>
    </div>
  );
}
