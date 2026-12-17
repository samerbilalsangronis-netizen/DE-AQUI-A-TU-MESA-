import { AccountSync } from "@/components/account/AccountSync";
import { BottomNav } from "@/components/layout/BottomNav";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="pb-safe-nav md:pb-0">{children}</div>
      <BottomNav />
      <AccountSync />
    </>
  );
}
