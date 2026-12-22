import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminLoginForm from "@/components/admin/AdminLoginForm";
import { DEFAULT_ADMIN_EMAIL, DEFAULT_ADMIN_PASSWORD, ensureAdminSeeded, getAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin sign in",
  description: "Jové Atelier store admin sign in.",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  const admin = await getAdmin();
  if (admin) redirect("/admin");
  ensureAdminSeeded();
  const hasCustomEnv = Boolean(process.env.ADMIN_EMAIL || process.env.ADMIN_PASSWORD);
  const showDemo = !hasCustomEnv && process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
  return <AdminLoginForm demo={showDemo ? { email: DEFAULT_ADMIN_EMAIL, password: DEFAULT_ADMIN_PASSWORD } : undefined} />;
}
