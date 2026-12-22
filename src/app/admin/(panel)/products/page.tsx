import type { Metadata } from "next";
import ProductsManager from "@/components/admin/ProductsManager";
import { listCatalog } from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Products" };

export default async function AdminProductsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const q = Array.isArray(params.q) ? params.q[0] : params.q;
  const startNew = (Array.isArray(params.new) ? params.new[0] : params.new) === "1";
  return <ProductsManager initialProducts={listCatalog(true)} initialQuery={q || ""} startNew={startNew} />;
}
