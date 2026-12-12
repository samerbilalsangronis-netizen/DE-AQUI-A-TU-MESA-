/**
 * Iluminación de estudio para los fondos de color (los negocios sin brasas):
 * foco de luz detrás del producto, rayos que giran muy lento, bordes en sombra y grano.
 * Todo en blanco/negro con transparencia: sirve sobre cualquier color y no "salta"
 * mientras el nuevo color se expande. Los rayos solo giran en equipos rápidos y sin
 * "reducir movimiento"; si no, quedan quietos.
 */
export function Spotlight({ spin }: { spin: boolean }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
    >
      <div
        className="hero-rays absolute left-1/2 top-[57%] aspect-square w-[220vmax] md:top-1/2"
        style={{
          animationPlayState: spin ? "running" : "paused",
          background:
            "repeating-conic-gradient(from 0deg, rgba(255,255,255,0.11) 0deg 5deg, rgba(255,255,255,0) 5deg 15deg)",
          WebkitMaskImage:
            "radial-gradient(circle, #000 0%, rgba(0,0,0,0.6) 14%, transparent 34%)",
          maskImage:
            "radial-gradient(circle, #000 0%, rgba(0,0,0,0.6) 14%, transparent 34%)",
        }}
      />
      {/* foco principal detrás del producto */}
      <div
        className="absolute left-1/2 top-[57%] aspect-square w-[min(150vw,120svh)] -translate-x-1/2 -translate-y-1/2 md:top-1/2 md:w-[min(90vw,150svh)]"
        style={{
          background:
            "radial-gradient(circle, rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.24) 22%, rgba(255,255,255,0.07) 40%, transparent 60%)",
        }}
      />
      {/* bordes en sombra: profundidad y legibilidad del texto */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(ellipse 80% 75% at 50% 50%, transparent 38%, rgba(0,0,0,0.46) 100%)",
        }}
      />
      {/* piso: oscurece abajo y asienta las miniaturas */}
      <div
        className="absolute inset-x-0 bottom-0 h-[38%]"
        style={{
          background: "linear-gradient(to top, rgba(0,0,0,0.32), transparent)",
        }}
      />
      <div className="hero-grain absolute inset-0" />
    </div>
  );
}
