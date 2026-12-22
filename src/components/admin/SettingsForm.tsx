"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, KeyRound, Loader2, Mail, Megaphone, Save, ShieldCheck, Target } from "lucide-react";
import { AdminField, AdminCard, Pill, SectionHeading } from "@/components/admin/ui";
import { cn, formatNaira } from "@/lib/format";
import type { JoveSettings } from "@/lib/types";

function Switch({ checked, onChange, label, description }: { checked: boolean; onChange: (value: boolean) => void; label: string; description: string }) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-[20px] bg-paper px-4 py-3.5">
      <span className="min-w-0">
        <span className="block text-[12.5px] font-bold text-ink">{label}</span>
        <span className="mt-0.5 block text-[11px] leading-relaxed text-muted">{description}</span>
      </span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="peer sr-only" />
      <span aria-hidden="true" className={cn("relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition", checked ? "bg-brand" : "bg-line")}>
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-sm transition-all", checked ? "left-[22px]" : "left-0.5")} />
      </span>
    </label>
  );
}

export default function SettingsForm({
  initialSettings,
  adminEmail,
  smtpConfigured,
  smtpHost,
}: {
  initialSettings: JoveSettings;
  adminEmail: string;
  smtpConfigured: boolean;
  smtpHost: string;
}) {
  const router = useRouter();
  const [form, setForm] = useState({
    announcement: initialSettings.announcement,
    announcementHref: initialSettings.announcementHref,
    orderAlertEmail: initialSettings.orderAlertEmail,
    lowStockThreshold: String(initialSettings.lowStockThreshold),
    monthlyGoal: String(initialSettings.monthlyGoal),
    emailNotifications: initialSettings.emailNotifications,
  });
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const [password, setPassword] = useState({ current: "", next: "", confirm: "" });
  const [passwordBusy, setPasswordBusy] = useState(false);
  const [passwordNotice, setPasswordNotice] = useState<{ tone: "ok" | "error"; text: string } | null>(null);

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
    if (notice) setNotice(null);
  }

  async function saveSettings(event: React.FormEvent) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);
    setNotice(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          announcement: form.announcement,
          announcementHref: form.announcementHref,
          orderAlertEmail: form.orderAlertEmail,
          lowStockThreshold: Number(form.lowStockThreshold),
          monthlyGoal: Number(form.monthlyGoal),
          emailNotifications: form.emailNotifications,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; settings?: JoveSettings; error?: string };
      if (!res.ok || !data.ok || !data.settings) {
        setNotice({ tone: "error", text: data.error || "Could not save settings." });
        setSaving(false);
        return;
      }
      const saved = data.settings;
      setForm({
        announcement: saved.announcement,
        announcementHref: saved.announcementHref,
        orderAlertEmail: saved.orderAlertEmail,
        lowStockThreshold: String(saved.lowStockThreshold),
        monthlyGoal: String(saved.monthlyGoal),
        emailNotifications: saved.emailNotifications,
      });
      setNotice({ tone: "ok", text: "Settings saved — the announcement bar and emails are updated." });
      router.refresh();
    } catch {
      setNotice({ tone: "error", text: "Could not reach the server. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(event: React.FormEvent) {
    event.preventDefault();
    if (passwordBusy) return;
    setPasswordNotice(null);
    if (!password.current || !password.next) {
      setPasswordNotice({ tone: "error", text: "Enter your current and new password." });
      return;
    }
    if (password.next.length < 8) {
      setPasswordNotice({ tone: "error", text: "New password must be at least 8 characters." });
      return;
    }
    if (password.next !== password.confirm) {
      setPasswordNotice({ tone: "error", text: "New passwords do not match." });
      return;
    }
    setPasswordBusy(true);
    try {
      const res = await fetch("/api/admin/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ current: password.current, next: password.next }),
      });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !data.ok) {
        setPasswordNotice({ tone: "error", text: data.error || "Could not change password." });
        setPasswordBusy(false);
        return;
      }
      setPassword({ current: "", next: "", confirm: "" });
      setPasswordNotice({ tone: "ok", text: data.message || "Password updated." });
    } catch {
      setPasswordNotice({ tone: "error", text: "Could not reach the server." });
    } finally {
      setPasswordBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-muted">Store workspace · Settings</p>
          <h1 className="mt-2 font-display text-[30px] font-bold leading-[1.03] tracking-[-0.045em] text-ink sm:text-[38px]">Studio settings</h1>
          <p className="mt-2 max-w-xl text-sm text-muted">Tune the storefront announcement, monthly goal, alerts and admin security.</p>
        </div>
        <button type="submit" form="settings-form" disabled={saving} className="btn btn-primary !px-5 !py-3 text-xs disabled:opacity-60">
          {saving ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
          {saving ? "Saving…" : "Save settings"}
        </button>
      </div>

      {notice ? (
        <div className={cn("flex items-start gap-2.5 rounded-[20px] px-4 py-3.5 text-xs font-medium", notice.tone === "ok" ? "bg-[#e9f0e2] text-[#3f6037]" : "bg-[#f9e3e0] text-[#9a2f37]")}>
          {notice.tone === "ok" ? <Check className="mt-0.5 h-3.5 w-3.5 shrink-0" /> : null} {notice.text}
        </div>
      ) : null}

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
        <form id="settings-form" onSubmit={saveSettings} noValidate className="min-w-0 space-y-5">
          <AdminCard className="p-5 sm:p-6">
            <SectionHeading title="Announcement bar" subtitle="The slim wine strip at the top of every storefront page." action={<span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-brand-soft text-brand"><Megaphone className="h-4 w-4" /></span>} />
            <div className="mt-4 space-y-4">
              <AdminField label="Announcement text" hint="Keep it short and useful — one line works best. Appears above the header until the visitor scrolls.">
                <input value={form.announcement} onChange={(event) => update("announcement", event.target.value.slice(0, 240))} maxLength={240} className="field" placeholder="Port Harcourt delivery from ₦3,500 · Nationwide from ₦7,500" />
              </AdminField>
              <AdminField label="Link target" hint="Where “Shop gifts” points — a path such as /shop or a full https:// URL.">
                <input value={form.announcementHref} onChange={(event) => update("announcementHref", event.target.value.slice(0, 200))} maxLength={200} className="field" placeholder="/shop" />
              </AdminField>
              <div className="rounded-[20px] bg-paper px-4 py-3.5">
                <p className="text-[10px] font-bold uppercase tracking-[0.15em] text-muted">Live preview</p>
                <div className="mt-2 flex items-center justify-center gap-2 overflow-hidden rounded-full bg-brand px-4 py-2 text-center text-[11px] font-medium text-cream">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sun" />
                  <span className="truncate">{form.announcement || "Your announcement appears here"}</span>
                </div>
              </div>
            </div>
          </AdminCard>

          <AdminCard className="p-5 sm:p-6">
            <SectionHeading title="Orders, goals & alerts" subtitle="Powers the overview dashboard, stock alerts and email notifications." action={<span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-brand-soft text-brand"><Target className="h-4 w-4" /></span>} />
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <AdminField label="Order alert email" hint="New gift requests and inquiries are sent here.">
                <input type="email" value={form.orderAlertEmail} onChange={(event) => update("orderAlertEmail", event.target.value)} maxLength={160} className="field" placeholder="hello@joveatelier.com" />
              </AdminField>
              <AdminField label="Monthly goal (₦)" hint={`Shown on the overview as a goal banner.${Number(form.monthlyGoal) > 0 ? ` Currently ${formatNaira(Number(form.monthlyGoal))}.` : ""}`}>
                <input type="number" min="0" step="10000" value={form.monthlyGoal} onChange={(event) => update("monthlyGoal", event.target.value)} className="field" />
              </AdminField>
              <AdminField label="Low-stock threshold" hint="Default alert level for gifts and the overview to-do list.">
                <input type="number" min="1" max="1000" step="1" value={form.lowStockThreshold} onChange={(event) => update("lowStockThreshold", event.target.value)} className="field" />
              </AdminField>
              <div className="flex items-end">
                <Switch
                  checked={form.emailNotifications}
                  onChange={(value) => update("emailNotifications", value)}
                  label="Automatic emails"
                  description="Send order confirmations, alerts, status updates, inquiry replies and newsletter welcomes automatically. Off = outbox only for test emails."
                />
              </div>
            </div>
          </AdminCard>
        </form>

        <div className="min-w-0 space-y-5">
          <AdminCard className="p-5 sm:p-6">
            <SectionHeading title="Email delivery" subtitle="Transactional email runs through SMTP." action={<span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-brand-soft text-brand"><Mail className="h-4 w-4" /></span>} />
            <div className="mt-4 flex items-center justify-between gap-3 rounded-[20px] bg-paper px-4 py-3.5">
              <div>
                <p className="text-[12.5px] font-bold text-ink">{smtpConfigured ? "SMTP connected" : "Outbox mode"}</p>
                <p className="mt-0.5 text-[11px] text-muted">{smtpConfigured ? `Sending via ${smtpHost || "SMTP"}` : "Emails are saved with full previews until SMTP is configured."}</p>
              </div>
              <Pill tone={smtpConfigured ? "green" : "amber"}>{smtpConfigured ? "Live" : "Not configured"}</Pill>
            </div>
            <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
              Add <code className="rounded bg-paper px-1.5 py-0.5 text-[10.5px]">SMTP_HOST</code>, <code className="rounded bg-paper px-1.5 py-0.5 text-[10.5px]">SMTP_PORT</code>, <code className="rounded bg-paper px-1.5 py-0.5 text-[10.5px]">SMTP_USER</code>, <code className="rounded bg-paper px-1.5 py-0.5 text-[10.5px]">SMTP_PASS</code> and <code className="rounded bg-paper px-1.5 py-0.5 text-[10.5px]">EMAIL_FROM</code> to your environment and restart to start delivering.
            </p>
            <a href="/admin/emails" className="btn btn-light mt-4 w-full !py-3 text-xs">Open email outbox &amp; templates</a>
          </AdminCard>

          <AdminCard className="p-5 sm:p-6">
            <SectionHeading title="Security" subtitle="Change the password for this admin account." action={<span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-brand-soft text-brand"><ShieldCheck className="h-4 w-4" /></span>} />
            <p className="mt-4 text-[11.5px] text-muted">Signed in as <strong className="font-semibold text-ink">{adminEmail}</strong></p>
            <form onSubmit={changePassword} noValidate className="mt-4 space-y-3.5">
              {passwordNotice ? (
                <div className={cn("rounded-2xl px-4 py-3 text-xs font-medium", passwordNotice.tone === "ok" ? "bg-[#e9f0e2] text-[#3f6037]" : "bg-[#f9e3e0] text-[#9a2f37]")}>{passwordNotice.text}</div>
              ) : null}
              <AdminField label="Current password">
                <input type="password" value={password.current} onChange={(event) => setPassword((current) => ({ ...current, current: event.target.value }))} autoComplete="current-password" className="field" />
              </AdminField>
              <AdminField label="New password" hint="At least 8 characters.">
                <input type="password" value={password.next} onChange={(event) => setPassword((current) => ({ ...current, next: event.target.value }))} autoComplete="new-password" className="field" />
              </AdminField>
              <AdminField label="Confirm new password">
                <input type="password" value={password.confirm} onChange={(event) => setPassword((current) => ({ ...current, confirm: event.target.value }))} autoComplete="new-password" className="field" />
              </AdminField>
              <button type="submit" disabled={passwordBusy} className="btn btn-dark w-full !py-3.5 text-xs disabled:opacity-60">
                {passwordBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <KeyRound className="h-3.5 w-3.5" />} Update password
              </button>
            </form>
          </AdminCard>
        </div>
      </div>
    </div>
  );
}
