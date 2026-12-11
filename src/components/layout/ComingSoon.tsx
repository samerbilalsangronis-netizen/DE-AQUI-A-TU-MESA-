import { StoreHeader } from "./StoreHeader";

/** Pantalla provisional para secciones que llegan en fases posteriores. */
export function ComingSoon({ title, phase, children }: { title: string; phase: string; children?: React.ReactNode }) {
  return (
    <>
      <StoreHeader />
      <main className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="display text-5xl">{title}</h1>
        <p className="mt-4 text-muted">Esta sección se construye en la {phase}.</p>
        {children}
      </main>
    </>
  );
}
