"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef } from "react";
import { withAlpha } from "@/lib/colors";

/**
 * Fondo "brasas ardientes" (estilo del menú de Épico):
 * negro + resplandor de fuego desde abajo + contraluz detrás del producto + chispas que suben.
 * Al cambiar de producto (flareKey) hay una ráfaga de chispas y el resplandor cambia de tono.
 */
export function Embers({
  glow,
  flareKey,
  density,
  reduced,
}: {
  glow: string;
  flareKey: string;
  /** chispas simultáneas (0 = sin animación) */
  density: number;
  reduced: boolean;
}) {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.div
          key={glow}
          className="absolute inset-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.9 }}
        >
          {/* cama de brasas: rojo profundo → tono del producto → núcleo casi blanco */}
          <div
            className="embers-flicker absolute inset-x-[-15%] bottom-[-12%] h-[55%]"
            style={{
              background: `radial-gradient(ellipse 75% 75% at 50% 100%, ${withAlpha("#B3200A", 0.9)}, ${withAlpha("#7A1205", 0.45)} 45%, transparent 75%)`,
              filter: "blur(10px)",
            }}
          />
          <div
            className="embers-flicker absolute inset-x-[-5%] bottom-[-8%] h-[36%]"
            style={{
              background: `radial-gradient(ellipse 60% 70% at 50% 100%, ${withAlpha(glow, 1)}, ${withAlpha(glow, 0.55)} 35%, transparent 72%)`,
              filter: "blur(6px)",
              animationDelay: "-1.3s",
              animationDuration: "2.4s",
            }}
          />
          <div
            className="embers-flicker absolute inset-x-[18%] bottom-[-5%] h-[16%]"
            style={{
              background: `radial-gradient(ellipse 60% 70% at 50% 100%, rgba(255,236,190,0.85), ${withAlpha(glow, 0.4)} 45%, transparent 75%)`,
              filter: "blur(8px)",
              animationDuration: "1.7s",
            }}
          />
          {/* contraluz detrás del producto */}
          <div
            className="absolute left-1/2 top-[56%] aspect-square w-[min(110vw,70svh)] -translate-x-1/2 -translate-y-1/2 md:top-[52%] md:w-[min(60vw,90vh)]"
            style={{ background: `radial-gradient(circle, ${withAlpha(glow, 0.5)}, ${withAlpha(glow, 0.16)} 45%, transparent 68%)` }}
          />
        </motion.div>
      </AnimatePresence>
      {/* humo oscuro arriba para que se lea el texto */}
      <div className="absolute inset-0" style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.55), transparent 35%, transparent 100%)" }} />
      {!reduced && density > 0 && <Sparks density={density} flareKey={flareKey} />}
    </div>
  );
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  size: number;
  hue: number;
  wobble: number;
}

const HUES = [18, 26, 34, 42, 8];

function Sparks({ density, flareKey }: { density: number; flareKey: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const burst = useRef<(n: number) => void>(() => {});

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const sparks: Spark[] = [];
    const spawn = (fromCenter = false): Spark => {
      const max = 2.5 + Math.random() * 3.5;
      return {
        x: fromCenter ? w * (0.35 + Math.random() * 0.3) : Math.random() * w,
        y: fromCenter ? h * (0.6 + Math.random() * 0.2) : h + 10 - Math.random() * h * 0.25,
        vx: (Math.random() - 0.5) * (fromCenter ? 140 : 30),
        vy: -(fromCenter ? 120 + Math.random() * 220 : 40 + Math.random() * 90),
        life: 0,
        max,
        size: 1 + Math.random() * (Math.random() < 0.2 ? 3.2 : 1.8),
        hue: HUES[Math.floor(Math.random() * HUES.length)],
        wobble: Math.random() * Math.PI * 2,
      };
    };
    for (let i = 0; i < density; i++) {
      const s = spawn();
      s.life = Math.random() * s.max;
      s.y = Math.random() * h;
      sparks.push(s);
    }
    burst.current = (n) => {
      for (let i = 0; i < n; i++) sparks.push(spawn(true));
    };

    let raf = 0;
    let last = performance.now();
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!visible || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (let i = sparks.length - 1; i >= 0; i--) {
        const s = sparks[i];
        s.life += dt;
        s.wobble += dt * 3;
        s.vx *= 0.985;
        s.x += (s.vx + Math.sin(s.wobble) * 18) * dt;
        s.y += s.vy * dt;
        const t = s.life / s.max;
        if (t >= 1 || s.y < -20) {
          if (sparks.length > density) sparks.splice(i, 1);
          else sparks[i] = spawn();
          continue;
        }
        const alpha = Math.sin(Math.PI * Math.min(1, t * 1.4)) * (0.55 + 0.45 * Math.sin(now / 90 + i));
        const r = s.size * (1 - t * 0.5);
        const g = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, r * 4);
        g.addColorStop(0, `hsla(${s.hue + 15}, 100%, 75%, ${alpha})`);
        g.addColorStop(0.3, `hsla(${s.hue}, 100%, 55%, ${alpha * 0.6})`);
        g.addColorStop(1, `hsla(${s.hue}, 100%, 45%, 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(s.x, s.y, r * 4, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
    };
  }, [density]);

  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    burst.current(Math.round(density * 0.6));
  }, [flareKey, density]);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}
