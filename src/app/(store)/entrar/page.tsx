import { SignInForm } from "@/components/account/AuthForms";

export const metadata = { title: "Entrar", robots: { index: false } };

const NOTICES: Record<string, string> = {
  confirmado: "¡Correo confirmado! Ya puedes entrar.",
  enlace: "El enlace venció o ya se usó. Entra con tu correo y contraseña, o pide uno nuevo.",
};

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string; aviso?: string }> }) {
  const { next, aviso } = await searchParams;
  return <SignInForm next={next} notice={aviso ? NOTICES[aviso] : undefined} />;
}
