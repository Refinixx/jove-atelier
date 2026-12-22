import type { Metadata } from "next";
import SettingsForm from "@/components/admin/SettingsForm";
import { getAdmin } from "@/lib/auth";
import { SITE } from "@/lib/brand";
import { emailConfigured } from "@/lib/email";
import { getStoreSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Settings" };

export default async function AdminSettingsPage() {
  const admin = await getAdmin();
  return (
    <SettingsForm
      initialSettings={getStoreSettings()}
      adminEmail={admin?.email || SITE.email}
      smtpConfigured={emailConfigured()}
      smtpHost={process.env.SMTP_HOST || ""}
    />
  );
}
