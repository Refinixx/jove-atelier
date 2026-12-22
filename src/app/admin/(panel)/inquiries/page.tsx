import type { Metadata } from "next";
import InquiriesManager from "@/components/admin/InquiriesManager";
import { listInquiries } from "@/lib/db";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Inquiries" };

export default async function AdminInquiriesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams;
  const open = Array.isArray(params.open) ? params.open[0] : params.open;
  return <InquiriesManager initialInquiries={listInquiries()} initialOpenId={open} />;
}
