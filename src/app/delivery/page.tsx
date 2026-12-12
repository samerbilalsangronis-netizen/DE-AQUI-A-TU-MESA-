import { DriverPanel } from "@/components/delivery/DriverPanel";
import { getDriverContext } from "@/lib/delivery/context";

export const metadata = { title: "Repartidor", robots: { index: false, follow: false } };

export default async function DeliveryPage() {
  const { driverId, name } = await getDriverContext("/delivery");
  return <DriverPanel driverId={driverId} driverName={name} />;
}
