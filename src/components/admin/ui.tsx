"use client";

import type { ReactNode } from "react";
import {
  Banknote,
  Clock,
  Eye,
  Inbox,
  Mail,
  Package,
  ShoppingBag,
  Star,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { cn } from "@/lib/format";

const KPI_ICONS = {
  wallet: Wallet,
  bag: ShoppingBag,
  users: Users,
  package: Package,
  banknote: Banknote,
  mail: Mail,
  star: Star,
  inbox: Inbox,
  trend: TrendingUp,
  truck: Truck,
  clock: Clock,
  eye: Eye,
} as const;

export type KpiIconName = keyof typeof KPI_ICONS;

export function AdminCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("admin-card", className)}>{children}</div>;
}

export function SectionHeading({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="font-display text-[19px] font-bold tracking-[-0.03em] text-ink">{title}</h2>
        {subtitle ? <p className="mt-1 text-xs leading-relaxed text-muted">{subtitle}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

const PILL_TONES: Record<string, string> = {
  green: "bg-[#e9f0e2] text-[#4f6b45]",
  blue: "bg-brand-soft text-brand",
  amber: "bg-sun/35 text-[#7a5320]",
  red: "bg-[#f9e3e0] text-[#9a2f37]",
  gray: "bg-paper text-ink-soft",
  sky: "bg-[#e6eef0] text-[#2f5c66]",
  ink: "bg-ink text-cream",
};

export function Pill({ tone = "gray", children, className }: { tone?: keyof typeof PILL_TONES; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-semibold leading-none", PILL_TONES[tone] ?? PILL_TONES.gray, className)}>
      {children}
    </span>
  );
}

export function KpiCard({
  label,
  value,
  note,
  icon,
  tone = "blue",
}: {
  label: string;
  value: string;
  note?: string;
  icon: KpiIconName;
  tone?: "blue" | "amber" | "green" | "rose" | "ink";
}) {
  const Icon = KPI_ICONS[icon];
  const iconTone: Record<string, string> = {
    blue: "bg-brand-soft text-brand",
    amber: "bg-sun/35 text-[#8a5a1f]",
    green: "bg-[#e9f0e2] text-[#4f6b45]",
    rose: "bg-[#f9e3e0] text-[#9a2f37]",
    ink: "bg-ink text-cream",
  };
  return (
    <div className="admin-card flex flex-col justify-between p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-muted">{label}</p>
          <p className="mt-2 truncate font-display text-[26px] font-bold leading-none tracking-[-0.04em] text-ink sm:text-[29px]">{value}</p>
        </div>
        <span className={cn("flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl", iconTone[tone])}>
          <Icon className="h-[18px] w-[18px]" />
        </span>
      </div>
      {note ? <p className="mt-4 text-[11px] leading-relaxed text-muted">{note}</p> : null}
    </div>
  );
}

export function AdminField({
  label,
  hint,
  error,
  children,
  className,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <label className={cn("block", className)}>
      <span className="field-label">{label}</span>
      {children}
      {error ? <span className="mt-1 block text-[11px] font-medium text-rose-600">{error}</span> : hint ? <span className="mt-1 block text-[10.5px] text-muted">{hint}</span> : null}
    </label>
  );
}

export function ToggleChip({
  active,
  onClick,
  children,
  swatch,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  swatch?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[11.5px] font-semibold transition",
        active ? "bg-brand text-cream shadow-warm" : "bg-paper text-ink-soft hover:bg-cream hover:text-ink",
      )}
    >
      {swatch ? <span className="h-3 w-3 rounded-full ring-1 ring-black/10" style={{ backgroundColor: swatch }} /> : null}
      {children}
    </button>
  );
}
