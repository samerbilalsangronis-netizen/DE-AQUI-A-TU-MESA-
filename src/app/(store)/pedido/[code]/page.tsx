import { OrderTracker } from "@/components/orders/OrderTracker";

export const metadata = { title: "Seguimiento del pedido", robots: { index: false } };

/** Seguimiento público: /pedido/DAM-1234?t=<token> */
export default async function TrackingPage({
  params,
  searchParams,
}: {
  params: Promise<{ code: string }>;
  searchParams: Promise<{ t?: string }>;
}) {
  const [{ code }, { t }] = await Promise.all([params, searchParams]);
  return <OrderTracker code={decodeURIComponent(code)} token={t ?? null} />;
}
