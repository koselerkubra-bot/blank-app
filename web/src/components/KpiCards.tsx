import { globalKpis } from "../lib/data";

export function KpiCards() {
  const k = globalKpis();
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Kpi title="Markets in 2026 results" value={String(k.marketCount)} sub="All included markets" />
      <Kpi title="Global overall (2026)" value={k.overall?.toFixed(1) ?? "—"} sub="Average of exact scores, rounded" />
      <Kpi
        title="Same-market YoY change"
        value={k.sameMarketYoy != null ? (k.sameMarketYoy >= 0 ? `+${k.sameMarketYoy.toFixed(1)}` : k.sameMarketYoy.toFixed(1)) : "—"}
        sub={`${k.sameMarketCount} markets with 2025 & 2026 scores`}
      />
      <Kpi title="Capability uplift" value="All 9 up" sub="Every capability improved globally (2025 → 2026)" />
    </div>
  );
}

function Kpi({ title, value, sub }: { title: string; value: string; sub: string }) {
  return (
    <Card>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{title}</p>
      <p className="mt-1 text-3xl font-semibold text-emerald-800">{value}</p>
      <p className="mt-1 text-xs text-slate-600">{sub}</p>
    </Card>
  );
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`rounded-xl border border-slate-200/80 bg-white p-4 shadow-sm ${className ?? ""}`}>
      {children}
    </div>
  );
}