import { formatNaira } from "@/lib/format";

export interface BarPoint {
  label: string;
  fullLabel: string;
  value: number;
  count: number;
}

export default function AdminBarChart({ data, height = 200 }: { data: BarPoint[]; height?: number }) {
  const max = Math.max(1, ...data.map((point) => point.value));
  return (
    <div>
      <div className="relative flex items-end gap-1.5 sm:gap-2.5" style={{ height }}>
        {/* faint guide lines */}
        <div className="pointer-events-none absolute inset-x-0 top-0 flex h-full flex-col justify-between">
          {[0, 1, 2, 3].map((line) => (
            <span key={line} className="block border-t border-dashed border-line/70" />
          ))}
        </div>
        {data.map((point) => {
          const pct = Math.round((point.value / max) * 100);
          return (
            <div key={point.fullLabel} className="group relative flex h-full flex-1 flex-col items-center justify-end gap-2" title={`${point.fullLabel}: ${formatNaira(point.value)} from ${point.count} ${point.count === 1 ? "request" : "requests"}`}>
              <div className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-xl bg-ink px-2.5 py-1.5 text-[10px] font-semibold text-cream shadow-card group-hover:block">
                {formatNaira(point.value)} · {point.count} {point.count === 1 ? "order" : "orders"}
              </div>
              <div className="relative z-[1] flex w-full max-w-[34px] items-end justify-center" style={{ height: `${Math.max(point.value > 0 ? 5 : 2, pct)}%` }}>
                <span className={`block h-full w-full rounded-t-[8px] transition-colors ${point.value > 0 ? "bg-gradient-to-t from-brand to-[#a03a49] group-hover:from-brand-deep" : "bg-line"}`} />
              </div>
              <span className="relative z-[1] text-[9.5px] font-medium text-muted">{point.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
