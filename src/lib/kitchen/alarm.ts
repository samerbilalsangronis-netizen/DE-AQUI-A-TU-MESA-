"use client";
/**
 * Alarma de pedido nuevo generada con Web Audio (sin archivos que descargar):
 * campanilla de dos tonos, fuerte, que se repite hasta que se atiende el pedido.
 * El navegador solo deja sonar audio después de que alguien toque la pantalla:
 * por eso existe el botón "Activar sonido".
 */
let ctx: AudioContext | null = null;

function audio(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AC) return null;
  ctx ??= new AC();
  return ctx;
}

/** Debe llamarse desde un toque/clic */
export async function unlockAudio(): Promise<boolean> {
  const a = audio();
  if (!a) return false;
  if (a.state !== "running") await a.resume().catch(() => {});
  return a.state === "running";
}

export const audioReady = () => ctx?.state === "running";

function tone(a: AudioContext, freq: number, start: number, dur: number, gain: number) {
  const osc = a.createOscillator();
  const g = a.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, start);
  g.gain.setValueAtTime(0.0001, start);
  g.gain.exponentialRampToValueAtTime(gain, start + 0.012);
  g.gain.exponentialRampToValueAtTime(0.0001, start + dur);
  osc.connect(g).connect(a.destination);
  osc.start(start);
  osc.stop(start + dur + 0.05);
}

/** Un "ding-dong-ding" (≈1,2 s) */
export function playAlarm(volume = 0.9) {
  const a = audio();
  if (!a || a.state !== "running") return;
  const t = a.currentTime + 0.02;
  const v = Math.max(0.05, Math.min(1, volume));
  [
    [1318.5, 0],
    [987.8, 0.28],
    [1318.5, 0.56],
    [1568, 0.84],
  ].forEach(([f, d]) => tone(a, f, t + d, 0.45, v));
}

/** Pitido corto de confirmación (acciones) */
export function playTick() {
  const a = audio();
  if (!a || a.state !== "running") return;
  tone(a, 1760, a.currentTime + 0.01, 0.12, 0.25);
}

/** Alerta del repartidor: distinta a la de la cocina (bocina corta de dos tonos, x2) */
export function playDriverAlarm(volume = 0.9) {
  const a = audio();
  if (!a || a.state !== "running") return;
  const t = a.currentTime + 0.02;
  const v = Math.max(0.05, Math.min(1, volume));
  [
    [784, 0],
    [1175, 0.18],
    [784, 0.5],
    [1175, 0.68],
  ].forEach(([f, d]) => tone(a, f, t + d, 0.22, v));
}
