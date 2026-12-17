import { ForgotPasswordForm } from "@/components/account/AuthForms";

export const metadata = { title: "Recuperar contraseña", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <ForgotPasswordForm next={next} />;
}
