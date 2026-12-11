import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-6 text-center">
      <p className="display text-[120px] leading-none text-terracotta">404</p>
      <h1 className="mt-2 text-2xl font-extrabold">Este plato no está en el menú</h1>
      <Link href="/" className="pressable mt-8 rounded-full bg-terracotta px-6 py-3 font-bold text-ink">
        Volver al inicio
      </Link>
    </main>
  );
}
