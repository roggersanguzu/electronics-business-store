import { StoreFooter } from "@/components/store/store-footer";
import { StoreHeader } from "@/components/store/store-header";
import { DatabaseSetupNotice } from "@/components/ui/database-setup-notice";
import { isMongoConfigured } from "@/server/config/env";

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <StoreHeader />
      {!isMongoConfigured() && <DatabaseSetupNotice />}
      <main className="flex-1">{children}</main>
      <StoreFooter />
    </div>
  );
}
