"use client";

/**
 * Hero de producto a pantalla completa (la pieza visual principal de la app).
 *
 * Al cambiar de producto:
 *  - el nuevo color de fondo se expande en círculo desde el producto (solo transform),
 *  - el producto sale girando hacia un lado y el nuevo entra desde el otro,
 *  - los ingredientes se dispersan y se recomponen alrededor del nuevo producto,
 *  - la palabra gigante de fondo y el título cambian con entrada palabra por palabra.
 *
 * Se maneja con miniaturas, flechas, teclado, swipe/arrastre (el producto sigue al dedo)
 * y opcionalmente autoplay. Respeta prefers-reduced-motion y baja la carga en equipos lentos.
 */
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type MotionValue,
  type PanInfo,
} from "framer-motion";
import { Bike, ChevronLeft, ChevronRight, Clock, Plus, Star } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ingredient } from "@/config/ingredients";
import { emojiSrc } from "@/config/productVisuals";
import { useDeviceTier } from "@/hooks/useDeviceTier";
import { useParallax } from "@/hooks/useParallax";
import { readableOn, withAlpha } from "@/lib/colors";
import { formatPrice } from "@/lib/format";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { FloatingElement } from "@/types/domain";
import { Embers } from "./Embers";
import { Spotlight } from "./Spotlight";
import { ProductArt } from "./ProductArt";

export interface HeroSlide {
  id: string;
  /** "HAMBURGUESAS · 01 / 04" */
  eyebrow: string;
  title: string;
  /** Frase corta en negrita bajo el título */
  subtitle?: string | null;
  /** Palabra del subtítulo resaltada con marcador */
  highlight?: string | null;
  description?: string | null;
  price?: number;
  bg: string;
  /** Color de marca para el botón (por defecto, contraste automático) */
  accent?: string;
  watermark: string;
  emoji: string;
  imageUrl?: string | null;
  floating: FloatingElement[];
  /** Columna derecha en escritorio ("LLEVA"), con miniatura de cada elemento */
  details?: { heading: string; items: { label: string; image?: string | null }[] };
  /** Datos rápidos del pedido (tiempo, envío, calificación) */
  facts?: { icon: HeroFactIcon; label: string }[];
  chips?: string[];
  ctaLabel: string;
  href?: string;
  badge?: string;
  available?: boolean;
  /** Fondo especial: "embers" = negro con brasas (glow = tono del fuego) */
  effect?: "embers";
  glow?: string;
  /** Logo del negocio sobre el título (hero del inicio) */
  logo?: string | null;
  /** Miniatura del carrusel: logo del negocio (o su inicial) en vez del producto. */
  thumb?: { src: string | null; letter: string; color: string; bg: string };
}

export type HeroFactIcon = "clock" | "delivery" | "star";
const FACT_ICONS = { clock: Clock, delivery: Bike, star: Star } as const;

interface ProductHeroProps {
  slides: HeroSlide[];
  onCta?: (slide: HeroSlide, index: number) => void;
  autoplayMs?: number;
  /** Se dibuja encima del hero (barra superior) */
  header?: React.ReactNode;
  onActiveChange?: (slide: HeroSlide) => void;
  className?: string;
  /** Escribe el color activo en <meta name="theme-color"> */
  syncThemeColor?: boolean;
}

// Posiciones de los ingredientes alrededor del producto (en % del ancho del producto).
// depth 0 = detrás (más pequeño y desenfocado), 1 = delante.
const SLOTS = [
  { x: -62, y: -38, s: 0.24, d: 0, r: -18 },
  { x: 60, y: -44, s: 0.2, d: 0, r: 22 },
  { x: 66, y: 30, s: 0.3, d: 1, r: -10 },
  { x: -66, y: 34, s: 0.28, d: 1, r: 14 },
  { x: -18, y: -66, s: 0.16, d: 0, r: 30 },
  { x: 26, y: 62, s: 0.2, d: 1, r: -26 },
  { x: 84, y: -6, s: 0.14, d: 0, r: 8 },
  { x: -86, y: -4, s: 0.15, d: 0, r: -8 },
] as const;

const wrap = (i: number, n: number) => ((i % n) + n) % n;

export function ProductHero({
  slides,
  onCta,
  autoplayMs,
  header,
  onActiveChange,
  className,
  syncThemeColor = true,
}: ProductHeroProps) {
  const [[index, direction], setState] = useState<[number, number]>([0, 1]);
  const [baseColor, setBaseColor] = useState(slides[0]?.bg ?? "#0F0D0B");
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const tier = useDeviceTier();
  const parallax = useParallax(!reduced && tier === "high");
  const dragX = useMotionValue(0);
  const rootRef = useRef<HTMLElement>(null);
  const slide = slides[index];
  const n = slides.length;

  const go = useCallback(
    (to: number, dir?: number) => {
      setState(([cur]) => {
        const next = wrap(to, n);
        if (next === cur) return [cur, 1];
        return [next, dir ?? (to > cur ? 1 : -1)];
      });
    },
    [n],
  );
  const next = useCallback(() => setState(([cur]) => [wrap(cur + 1, n), 1]), [n]);
  const prev = useCallback(() => setState(([cur]) => [wrap(cur - 1, n), -1]), [n]);

  // Notificar y sincronizar el color de la barra del navegador
  useEffect(() => {
    if (!slide) return;
    onActiveChange?.(slide);
    if (!syncThemeColor) return;
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    meta.content = slide.bg;
  }, [slide, onActiveChange, syncThemeColor]);

  // Autoplay (se pausa al interactuar, con el mouse encima o con la pestaña oculta)
  useEffect(() => {
    if (!autoplayMs || paused || reduced || n < 2) return;
    const id = window.setInterval(() => {
      if (document.visibilityState === "visible") next();
    }, autoplayMs);
    return () => window.clearInterval(id);
  }, [autoplayMs, paused, reduced, n, next, index]);

  // Teclado (solo si el hero está visible)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
      const r = rootRef.current?.getBoundingClientRect();
      if (!r || r.bottom < 0 || r.top > window.innerHeight * 0.6) return;
      if (e.key === "ArrowRight") next();
      if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [next, prev]);

  const onDragEnd = (_: unknown, info: PanInfo) => {
    const swipe = info.offset.x + info.velocity.x * 0.2;
    if (swipe < -70) next();
    else if (swipe > 70) prev();
    setPaused(true);
  };

  if (!slide) return null;
  const autoplaying = !!autoplayMs && !paused && !reduced && n > 1;
  const fg = readableOn(slide.bg);
  const accent = slide.accent ?? fg;
  const onAccent = readableOn(accent);
  const maxIngredients = tier === "low" ? 4 : SLOTS.length;
  // Con foto real, solo se muestran ingredientes que también tengan foto real
  // (las ilustraciones no se mezclan con fotografía).
  const floating = (slide.imageUrl ? slide.floating.filter((f) => f.image_url) : slide.floating).slice(0, maxIngredients);

  // Arrastre: el producto sigue al dedo; los ingredientes un poco más (sensación de profundidad)
  return (
    <section
      ref={rootRef}
      aria-roledescription="carrusel"
      aria-label="Productos destacados"
      onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setPaused(false)}
      className={cn(
        "relative isolate h-[calc(100svh-var(--bottom-nav-h)-var(--safe-bottom))] min-h-[580px] w-full overflow-hidden md:h-[100svh] md:min-h-[680px]",
        className,
      )}
      style={{ color: fg, backgroundColor: baseColor }}
    >
      {/* ---------------- Fondo: expansión circular del nuevo color ---------------- */}
      <motion.div
        key={`bg-${slide.id}`}
        aria-hidden
        className="absolute left-1/2 top-[48%] -z-10 aspect-square w-[260vmax] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{ backgroundColor: slide.bg }}
        initial={reduced ? { opacity: 0 } : { scale: 0 }}
        animate={reduced ? { opacity: 1 } : { scale: 1 }}
        transition={{ duration: reduced ? 0.2 : 0.9, ease: EASE_OUT_EXPO }}
        onAnimationComplete={() => setBaseColor(slide.bg)}
      />
      {slide.effect === "embers" && (
        <Embers
          glow={slide.glow ?? "#E85D04"}
          flareKey={slide.id}
          density={tier === "high" ? 110 : 40}
          reduced={!!reduced}
        />
      )}
      {/* iluminación de estudio sobre los fondos de color */}
      {slide.effect !== "embers" && <Spotlight spin={!reduced && tier === "high"} />}

      {/* ---------------- Palabra gigante de fondo ---------------- */}
      <AnimatePresence initial={false} custom={direction}>
        <motion.div
          key={`wm-${slide.id}`}
          aria-hidden
          custom={direction}
          className="pointer-events-none absolute inset-x-0 top-[30%] -z-10 select-none md:top-[24%]"
          initial={{ opacity: 0, x: `${direction * 12}%` }}
          animate={{ opacity: 1, x: "0%" }}
          exit={{ opacity: 0, x: `${-direction * 12}%` }}
          transition={{ duration: 0.8, ease: EASE_OUT_EXPO }}
        >
          <div className="hero-marquee display flex w-max whitespace-nowrap text-[42vw] leading-[0.85] md:text-[22vw]">
            {[0, 1].map((k) => (
              <span
                key={k}
                className="pr-[0.3em]"
                style={{ color: "transparent", WebkitTextStroke: `2px ${withAlpha(fg, 0.22)}` }}
              >
                {slide.watermark}
              </span>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {header && <div className="absolute inset-x-0 top-0 z-30">{header}</div>}

      {/* ---------------- Escenario central: producto + ingredientes ---------------- */}
      <div className="absolute inset-x-0 top-[57%] z-10 flex -translate-y-1/2 justify-center md:top-[50%]">
        <div className="relative aspect-square w-[min(70vw,40svh,380px)] md:w-[min(40vw,62vh,640px)]">
          {/* sombra en el piso: el producto "flota" sobre algo */}
          <div
            aria-hidden
            className={cn("absolute bottom-[2%] left-1/2 h-[11%] w-[60%] rounded-[50%] blur-xl md:blur-2xl", !reduced && "hero-shadow")}
            style={{
              background:
                slide.effect === "embers"
                  ? `radial-gradient(closest-side, ${withAlpha(slide.glow ?? "#E85D04", 0.55)}, transparent)`
                  : "radial-gradient(closest-side, rgba(0,0,0,0.6), transparent)",
            }}
          />
          <Ingredients
            floating={floating}
            slideId={slide.id}
            depth={0}
            parallax={parallax}
            dragX={dragX}
            blur={tier === "high"}
            reduced={!!reduced}
          />
          <ParallaxLayer parallax={parallax} strength={6} dragX={dragX} dragFactor={0.9}>
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={`p-${slide.id}`}
                custom={direction}
                variants={productVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="absolute inset-0"
                style={{ filter: `drop-shadow(0 40px 40px ${withAlpha("#000000", 0.35)})` }}
              >
                <div className={cn("absolute inset-0", !reduced && "hero-float-slow")}>
                  <ProductArt
                    src={slide.imageUrl}
                    emoji={slide.emoji}
                    alt={slide.title}
                    sizes="(min-width: 768px) 40vw, 70vw"
                    priority={index === 0}
                    className={slide.available === false ? "opacity-60 grayscale" : undefined}
                  />
                </div>
              </motion.div>
            </AnimatePresence>
          </ParallaxLayer>
          <Ingredients
            floating={floating}
            slideId={slide.id}
            depth={1}
            parallax={parallax}
            dragX={dragX}
            blur={false}
            reduced={!!reduced}
          />
        </div>
      </div>

      {/* Zona de arrastre (swipe) sobre el escenario */}
      {n > 1 && (
        <motion.div
          aria-hidden
          className="absolute inset-x-0 top-[22%] z-10 h-[52%] cursor-grab touch-pan-y active:cursor-grabbing md:inset-x-[28%]"
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.5}
          dragMomentum={false}
          style={{ x: dragX }}
          onDragEnd={onDragEnd}
        />
      )}

      {/* ---------------- Texto (izquierda / arriba en móvil) ---------------- */}
      {/* En escritorio el bloque vive entre la barra superior y las miniaturas: nunca se monta encima */}
      <div className="pointer-events-none absolute inset-x-0 top-[76px] z-20 px-5 md:bottom-[124px] md:top-[92px] md:flex md:max-w-[34%] md:flex-col md:justify-center md:pl-[5vw] md:pr-0 short:md:top-[80px] short:md:bottom-[104px]">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`t-${slide.id}`}
            initial="hidden"
            animate="show"
            exit="exit"
            variants={{ show: { transition: { staggerChildren: 0.06 } }, exit: { transition: { staggerChildren: 0.02 } } }}
          >
            {slide.logo && (
              <motion.img variants={fadeItem} src={slide.logo} alt="" className="mb-3 h-12 w-auto md:mb-4 md:h-20 short:md:mb-2 short:md:h-12" />
            )}
            <motion.p variants={fadeItem} className="text-[11px] font-extrabold uppercase tracking-[0.25em] opacity-80">
              {slide.badge ? <span className="mr-2 rounded-full px-2 py-0.5" style={{ background: withAlpha(fg, 0.12) }}>{slide.badge}</span> : null}
              {slide.eyebrow}
            </motion.p>
            <h2 className="display mt-2 text-[clamp(40px,12vw,58px)] md:text-[clamp(56px,6.4vw,112px)] short:md:text-[clamp(44px,5vw,76px)]">
              {splitTitle(slide.title).map((line, li) => (
                <span key={li} className="-mt-[0.12em] block overflow-hidden pb-[0.04em] pt-[0.12em]">
                  <motion.span className="block" variants={wordVariants}>
                    {line}
                  </motion.span>
                </span>
              ))}
            </h2>
            {slide.subtitle && (
              <motion.p variants={fadeItem} className="hero-mark mt-2 line-clamp-2 max-w-[30ch] text-[14px] font-extrabold italic md:mt-3 md:line-clamp-none md:max-w-[22ch] md:text-lg" style={{ ["--mark-bg" as string]: accent, ["--mark-fg" as string]: onAccent }}>
                <Highlighted text={slide.subtitle} word={slide.highlight} />
              </motion.p>
            )}
            {slide.description && (
              <motion.p
                variants={fadeItem}
                className={cn(
                  "mt-2 max-w-[36ch] text-[14px] font-medium leading-snug opacity-85 md:mt-3 md:text-[15px] md:leading-relaxed",
                  slide.subtitle ? "hidden md:block" : "line-clamp-2 md:line-clamp-none",
                  "short:md:line-clamp-2",
                )}
              >
                {slide.description}
              </motion.p>
            )}
            {slide.facts && slide.facts.length > 0 && (
              <motion.ul variants={fadeItem} className="mt-3 flex flex-wrap gap-1.5 md:mt-4 short:md:mt-3" aria-label="Datos del pedido">
                {slide.facts.map(({ icon, label }) => {
                  const Icon = FACT_ICONS[icon];
                  return (
                    <li
                      key={label}
                      className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold backdrop-blur-sm md:text-[13px]"
                      style={{ backgroundColor: withAlpha(slide.bg, 0.78), boxShadow: `inset 0 0 0 1px ${withAlpha(fg, 0.2)}` }}
                    >
                      <Icon aria-hidden className="h-3.5 w-3.5" strokeWidth={2.5} /> {label}
                    </li>
                  );
                })}
              </motion.ul>
            )}
            {/* Precio + CTA en escritorio */}
            <motion.div variants={fadeItem} className="pointer-events-auto mt-7 hidden items-center gap-5 md:flex short:md:mt-4">
              {slide.price != null && <span className="display text-5xl not-italic">{formatPrice(slide.price)}</span>}
              <Cta slide={slide} accent={accent} onAccent={onAccent} onClick={() => onCta?.(slide, index)} />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ---------------- Columna derecha (escritorio) ---------------- */}
      {slide.details && (
        <div className="pointer-events-none absolute right-[4vw] top-1/2 z-20 hidden w-[17vw] min-w-[200px] -translate-y-1/2 text-right md:block">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`d-${slide.id}`}
              initial="hidden"
              animate="show"
              exit="exit"
              variants={{ show: { transition: { staggerChildren: 0.04, delayChildren: 0.15 } } }}
            >
              <motion.p variants={fadeItem} className="mb-3 text-[11px] font-extrabold uppercase tracking-[0.3em] opacity-80">
                {slide.details.heading}
              </motion.p>
              <ul>
                {slide.details.items.map((it) => (
                  <motion.li
                    key={it.label}
                    variants={fadeItem}
                    className="flex items-center justify-end gap-3 border-b py-1.5 text-[15px] font-semibold"
                    style={{ borderColor: withAlpha(fg, 0.18) }}
                  >
                    {it.label}
                    {it.image && (
                      // eslint-disable-next-line @next/next/no-img-element -- miniatura decorativa
                      <img src={it.image} alt="" loading="lazy" className="h-9 w-9 shrink-0 object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.25)]" />
                    )}
                  </motion.li>
                ))}
              </ul>
              {slide.chips && slide.chips.length > 0 && (
                <motion.div variants={fadeItem} className="mt-5">
                  <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.3em] opacity-80">Personalízala</p>
                  <div className="flex flex-wrap justify-end gap-1.5">
                    {slide.chips.map((c) => (
                      <span key={c} className="rounded-full border px-3 py-1 text-xs font-bold" style={{ borderColor: withAlpha(fg, 0.3) }}>
                        {c}
                      </span>
                    ))}
                  </div>
                </motion.div>
              )}
            </motion.div>
          </AnimatePresence>
        </div>
      )}

      {/* ---------------- Zona del pulgar (móvil): precio + CTA ---------------- */}
      <div className="absolute inset-x-0 bottom-[92px] z-20 flex items-center justify-between gap-3 px-5 md:hidden">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={`pr-${slide.id}`}
            className="display text-[40px] not-italic leading-none"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3, ease: EASE_OUT_EXPO }}
          >
            {slide.price != null ? formatPrice(slide.price) : ""}
          </motion.span>
        </AnimatePresence>
        <Cta slide={slide} accent={accent} onAccent={onAccent} onClick={() => onCta?.(slide, index)} />
      </div>

      {/* ---------------- Miniaturas + flechas ---------------- */}
      {n > 1 && (
        <div className="absolute inset-x-0 bottom-5 z-20 flex items-center justify-center gap-2 px-4 md:bottom-8">
          <ArrowButton label="Anterior" onClick={() => { prev(); setPaused(true); }} fg={fg}>
            <ChevronLeft className="h-5 w-5" />
          </ArrowButton>
          <div className="flex max-w-[calc(100vw-140px)] snap-x gap-2 overflow-x-auto px-1 py-1">
            {slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => { go(i); setPaused(true); }}
                aria-label={`Ver ${s.title}`}
                aria-current={i === index ? "true" : undefined}
                className="pressable relative grid h-12 w-12 shrink-0 snap-center place-items-center rounded-full md:h-14 md:w-14"
                style={{ backgroundColor: withAlpha(fg, 0.1) }}
              >
                {i === index && (
                  <motion.span
                    layoutId="hero-thumb-ring"
                    className="absolute -inset-[3px] rounded-full border-2"
                    style={{ borderColor: autoplaying ? withAlpha(fg, 0.25) : fg }}
                    transition={{ type: "spring", stiffness: 500, damping: 34 }}
                  />
                )}
                {/* progreso del autoplay: cuánto falta para el siguiente */}
                {i === index && autoplaying && (
                  <svg key={`pg-${index}`} aria-hidden viewBox="0 0 36 36" className="pointer-events-none absolute -inset-[3px] h-[calc(100%+6px)] w-[calc(100%+6px)] -rotate-90">
                    <circle
                      cx="18" cy="18" r="17" fill="none" stroke={fg} strokeWidth="2" strokeLinecap="round"
                      pathLength={100} strokeDasharray="100"
                      style={{ animation: `hero-progress ${autoplayMs}ms linear forwards` }}
                    />
                  </svg>
                )}
                {s.thumb ? (
                  <span
                    className="relative grid h-10 w-10 place-items-center overflow-hidden rounded-full md:h-12 md:w-12"
                    style={{ backgroundColor: s.thumb.bg }}
                  >
                    {s.thumb.src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={s.thumb.src} alt="" className="h-full w-full object-cover" loading="lazy" decoding="async" />
                    ) : (
                      <span className="font-display text-lg font-extrabold md:text-xl" style={{ color: s.thumb.color }}>
                        {s.thumb.letter}
                      </span>
                    )}
                  </span>
                ) : (
                  <span className="relative h-8 w-8 md:h-9 md:w-9">
                    <ProductArt src={s.imageUrl} emoji={s.emoji} alt="" sizes="40px" />
                  </span>
                )}
              </button>
            ))}
          </div>
          <ArrowButton label="Siguiente" onClick={() => { next(); setPaused(true); }} fg={fg}>
            <ChevronRight className="h-5 w-5" />
          </ArrowButton>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        {slide.title} {slide.price != null ? formatPrice(slide.price) : ""}
      </p>
    </section>
  );
}

/* ============================== Subcomponentes ============================== */

const productVariants = {
  enter: (dir: number) => ({ x: `${dir * 70}%`, scale: 0.5, rotate: dir * 22, opacity: 0 }),
  center: {
    x: "0%",
    scale: 1,
    rotate: 0,
    opacity: 1,
    transition: { type: "spring" as const, stiffness: 140, damping: 20, mass: 0.9, delay: 0.08 },
  },
  exit: (dir: number) => ({
    x: `${-dir * 70}%`,
    scale: 0.45,
    rotate: -dir * 22,
    opacity: 0,
    transition: { duration: 0.45, ease: EASE_OUT_EXPO },
  }),
};

const fadeItem = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.45, ease: EASE_OUT_EXPO } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.18 } },
};

const wordVariants = {
  hidden: { y: "105%" },
  show: { y: "0%", transition: { duration: 0.6, ease: EASE_OUT_EXPO } },
  exit: { y: "-105%", transition: { duration: 0.22, ease: "easeIn" as const } },
};

/** Parte el título en 2 líneas equilibradas ("La Doble" / "Leyenda") */
function splitTitle(title: string): string[] {
  const words = title.split(" ");
  if (words.length < 2) return [title];
  let best = 1;
  let bestDiff = Infinity;
  for (let i = 1; i < words.length; i++) {
    const diff = Math.abs(words.slice(0, i).join(" ").length - words.slice(i).join(" ").length);
    if (diff < bestDiff) {
      bestDiff = diff;
      best = i;
    }
  }
  return [words.slice(0, best).join(" "), words.slice(best).join(" ")];
}

function Highlighted({ text, word }: { text: string; word?: string | null }) {
  const i = word ? text.toLowerCase().indexOf(word.toLowerCase()) : -1;
  if (!word || i < 0) return <>{text}</>;
  return (
    <>
      {text.slice(0, i)}
      <span className="mark">{text.slice(i, i + word.length)}</span>
      {text.slice(i + word.length)}
    </>
  );
}

function Cta({
  slide,
  accent,
  onAccent,
  onClick,
}: {
  slide: HeroSlide;
  accent: string;
  onAccent: string;
  onClick: () => void;
}) {
  const disabled = slide.available === false;
  const cls =
    "pressable pointer-events-auto inline-flex h-14 items-center gap-2 rounded-full px-6 text-[15px] font-extrabold shadow-[var(--shadow-soft)] disabled:opacity-60";
  const style = { backgroundColor: accent, color: onAccent };
  if (slide.href) {
    return (
      <Link href={slide.href} className={cls} style={style}>
        {slide.ctaLabel} <ChevronRight className="h-5 w-5" />
      </Link>
    );
  }
  return (
    <button type="button" onClick={onClick} disabled={disabled} className={cls} style={style}>
      {disabled ? "Agotado" : (<><Plus className="h-5 w-5" strokeWidth={3} /> {slide.ctaLabel}</>)}
    </button>
  );
}

function ArrowButton({
  label,
  onClick,
  fg,
  children,
}: {
  label: string;
  onClick: () => void;
  fg: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className="pressable hidden h-12 w-12 shrink-0 place-items-center rounded-full border md:grid"
      style={{ borderColor: withAlpha(fg, 0.3) }}
    >
      {children}
    </button>
  );
}

function ParallaxLayer({
  parallax,
  strength,
  dragX,
  dragFactor,
  children,
}: {
  parallax: { x: MotionValue<number>; y: MotionValue<number> };
  strength: number;
  dragX: MotionValue<number>;
  dragFactor: number;
  children: React.ReactNode;
}) {
  const px = useTransform(() => parallax.x.get() * strength + dragX.get() * dragFactor);
  const py = useTransform(parallax.y, (v) => v * strength);
  return (
    <motion.div className="absolute inset-0" style={{ x: px, y: py }}>
      {children}
    </motion.div>
  );
}

function Ingredients({
  floating,
  slideId,
  depth,
  parallax,
  dragX,
  blur,
  reduced,
}: {
  floating: FloatingElement[];
  slideId: string;
  depth: 0 | 1;
  parallax: { x: MotionValue<number>; y: MotionValue<number> };
  dragX: MotionValue<number>;
  blur: boolean;
  reduced: boolean;
}) {
  const items = floating
    .map((f, i) => ({ f, i, slot: SLOTS[i % SLOTS.length] }))
    .filter(({ slot }) => slot.d === depth);

  return (
    <ParallaxLayer parallax={parallax} strength={depth ? 26 : 12} dragX={dragX} dragFactor={depth ? 1.25 : 0.6}>
      <AnimatePresence initial={false}>
        {items.map(({ f, i, slot }) => (
          <motion.div
            key={`${slideId}-${f.key}-${i}`}
            aria-hidden
            className={cn("absolute left-1/2 top-1/2 aspect-square", depth === 0 ? "z-0" : "z-20")}
            style={{ width: `${slot.s * 100}%`, marginLeft: `${-slot.s * 50}%`, marginTop: `${-slot.s * 50}%` }}
            initial={reduced ? { opacity: 0 } : { x: "0%", y: "0%", scale: 0, rotate: -120, opacity: 0 }}
            animate={{
              x: `${(slot.x / slot.s)}%`,
              y: `${(slot.y / slot.s)}%`,
              scale: 1,
              rotate: slot.r,
              opacity: 1,
              transition: { type: "spring", stiffness: 120, damping: 14, delay: 0.18 + i * 0.05 },
            }}
            exit={{
              x: `${(slot.x * 2.2) / slot.s}%`,
              y: `${(slot.y * 2.2) / slot.s}%`,
              scale: 0.4,
              rotate: slot.r * 3,
              opacity: 0,
              transition: { duration: 0.45, ease: EASE_OUT_EXPO },
            }}
          >
            <div
              className={cn("relative h-full w-full", !reduced && "hero-float")}
              style={{
                animationDelay: `${-i * 0.9}s`,
                animationDuration: `${4.5 + (i % 3)}s`,
                filter: blur && depth === 0 ? "blur(1.5px)" : undefined,
              }}
            >
              <IngredientArt f={f} />
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </ParallaxLayer>
  );
}

function IngredientArt({ f }: { f: FloatingElement }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- ingredientes pequeños y decorativos
    <img
      src={f.image_url || emojiSrc(ingredient(f.key).emoji)}
      alt=""
      draggable={false}
      loading="lazy"
      className="pointer-events-none h-full w-full select-none object-contain drop-shadow-[0_12px_14px_rgba(0,0,0,0.25)]"
    />
  );
}
