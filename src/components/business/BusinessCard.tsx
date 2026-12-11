import { Clock, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { BUSINESS_CATEGORIES, type BusinessCategory } from "@/config/businesses.seed";
import { themeStyle } from "@/components/theme/BusinessTheme";
import { ProductPlaceholder } from "@/components/product/ProductPlaceholder";
import { withAlpha } from "@/lib/colors";
import { formatPrice } from "@/lib/format";
import type { Business, Product } from "@/types/domain";

/** Tarjeta de negocio (versión base de la Fase 1; en la Fase 2 gana shared-element y hover animado). */
export function BusinessCard({
  business,
  heroProduct,
  minFee,
}: {
  business: Business;
  heroProduct?: Pick<Product, "name" | "bg_color" | "image_cutout_url">;
  minFee: number;
}) {
  const cat = BUSINESS_CATEGORIES[business.category as BusinessCategory];
  return (
    <Link
      href={`/${business.slug}`}
      style={themeStyle(business.theme)}
      className="pressable group relative block overflow-hidden rounded-[var(--radius-card)] bg-ink-2 shadow-[var(--shadow-soft)]"
    >
      <div
        className="relative aspect-[16/10] overflow-hidden"
        style={{
          background:
            business.theme.hero_effect === "embers"
              ? `radial-gradient(ellipse 70% 60% at 65% 110%, ${withAlpha(business.theme.accent, 0.85)}, ${withAlpha(business.theme.accent, 0.2)} 45%, transparent 75%), ${business.theme.background}`
              : `linear-gradient(135deg, ${business.theme.primary}, ${withAlpha(business.theme.primary, 0.55)})`,
        }}
      >
        {business.theme.wordmark ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={business.theme.wordmark} alt="" className="pointer-events-none absolute bottom-3 left-3 z-10 h-12 w-auto drop-shadow-lg" />
        ) : (
          <span className="display pointer-events-none absolute -left-2 bottom-0 select-none text-[88px] leading-none text-black/10">
            {business.name}
          </span>
        )}
        {heroProduct && (
          <div className="absolute -right-6 -top-4 aspect-square w-[58%] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:scale-105">
            {heroProduct.image_cutout_url ? (
              <Image src={heroProduct.image_cutout_url} alt="" fill sizes="(min-width: 768px) 20vw, 50vw" className="object-contain drop-shadow-[0_18px_24px_rgba(0,0,0,0.45)]" />
            ) : (
              <ProductPlaceholder name={heroProduct.name} color={heroProduct.bg_color} />
            )}
          </div>
        )}
        <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/60 to-transparent" />
        <span
          className={`absolute left-3 top-3 rounded-full px-2.5 py-1 text-[11px] font-bold ${
            business.is_open ? "bg-success text-ink" : "bg-ink/80 text-muted"
          }`}
        >
          {business.is_open ? "● Abierto" : "Cerrado"}
        </span>
      </div>
      <div className="flex items-start justify-between gap-3 p-4">
        <div className="min-w-0">
          <h3 className="truncate text-lg font-extrabold text-cream">{business.name}</h3>
          <p className="truncate text-sm text-muted">
            {cat ? `${cat.emoji} ${cat.label}` : business.category} · {business.tagline}
          </p>
        </div>
        {business.rating_count > 0 && (
          <span className="flex shrink-0 items-center gap-1 rounded-full bg-cream/5 px-2 py-1 text-xs font-bold">
            <Star className="h-3.5 w-3.5 fill-warning text-warning" /> {business.rating.toFixed(1)}
          </span>
        )}
      </div>
      <div className="flex items-center gap-3 px-4 pb-4 text-xs font-semibold text-muted">
        <span className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" /> {business.avg_prep_minutes + 10}–{business.avg_prep_minutes + 25} min
        </span>
        <span>Envío desde {formatPrice(minFee)}</span>
      </div>
    </Link>
  );
}
