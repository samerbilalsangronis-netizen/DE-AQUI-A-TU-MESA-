import { SignUpForm } from "@/components/account/AuthForms";

export const metadata = { title: "Crear cuenta", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <SignUpForm next={next} />;
}
