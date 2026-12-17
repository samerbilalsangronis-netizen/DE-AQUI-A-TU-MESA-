import { NewPasswordForm } from "@/components/account/AuthForms";

export const metadata = { title: "Nueva contraseña", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <NewPasswordForm next={next} />;
}
