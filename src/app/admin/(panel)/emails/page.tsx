import type { Metadata } from "next";
import EmailsManager from "@/components/admin/EmailsManager";
import { getAdmin } from "@/lib/auth";
import { SITE } from "@/lib/brand";
import { listEmails, listSubscribers } from "@/lib/db";
import { EMAIL_TEMPLATES, emailConfigured } from "@/lib/email";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Emails" };

export default async function AdminEmailsPage() {
  const admin = await getAdmin();
  return (
    <EmailsManager
      initialEmails={listEmails()}
      subscribers={listSubscribers()}
      templates={EMAIL_TEMPLATES.map(({ key, label, audience, description }) => ({ key, label, audience, description }))}
      configured={emailConfigured()}
      defaultTestTo={admin?.email || SITE.email}
      smtpHost={process.env.SMTP_HOST || ""}
    />
  );
}
