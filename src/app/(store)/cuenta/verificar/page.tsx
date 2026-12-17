import { KycForm } from "@/components/account/KycForm";

export const metadata = { title: "Verifica tu cuenta", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  return <KycForm next={next} />;
}
