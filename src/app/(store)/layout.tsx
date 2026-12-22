import type { ReactNode } from "react";
import { StoreProvider } from "@/components/providers/StoreProvider";
import CartDrawer from "@/components/store/CartDrawer";
import StoreFooter from "@/components/store/StoreFooter";
import StoreHeader from "@/components/store/StoreHeader";
import { listCatalog } from "@/lib/catalog";
import { getStoreSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function StoreLayout({ children }: { children: ReactNode }) {
  const catalog = listCatalog();
  const settings = getStoreSettings();
  return (
    <StoreProvider>
      <div className="store-canvas flex min-h-screen flex-col">
        <StoreHeader catalog={catalog} announcement={settings.announcement} announcementHref={settings.announcementHref} />
        <main className="min-h-[60vh] flex-1 pb-24 lg:pb-0">{children}</main>
        <StoreFooter />
        <CartDrawer />
      </div>
    </StoreProvider>
  );
}
