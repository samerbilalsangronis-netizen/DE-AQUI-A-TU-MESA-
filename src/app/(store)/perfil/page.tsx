import { StoreHeader } from "@/components/layout/StoreHeader";
import { ProfileView } from "@/components/pwa/ProfileView";

export const metadata = { title: "Perfil" };

export default function Page() {
  return (
    <>
      <StoreHeader />
      <ProfileView />
    </>
  );
}
