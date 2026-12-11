import Link from "next/link";
import { ComingSoon } from "@/components/layout/ComingSoon";
export const metadata = { title: "Perfil" };
export default function Page() {
  return (
    <ComingSoon title="Perfil" phase="Fase 2">
      <Link href="/login" className="mt-8 inline-block rounded-full bg-terracotta px-6 py-3 font-bold text-ink">
        Entrar como aliado
      </Link>
    </ComingSoon>
  );
}
