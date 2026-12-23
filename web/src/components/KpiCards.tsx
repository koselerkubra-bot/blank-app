import { globalKpis } from "../lib/data";
import { SYNGENTA_GREEN } from "../lib/theme";

export function KpiCards() {
  const k = globalKpis();
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Kpi title="Markets in 2026 results" value={String(k.marketCount)} sub="Every row with In 2026 results = Yes in the consolidated file." />
      <Kpi title="Global overall (2026)" value={k.overall?.toFixed(1) ?? "—"} sub="Mean of exact 2026 scores across all markets, rounded to one decimal." accent />
      <Kpi
        title="Same-market YoY change"
        value={k.sameMarketYoy != null ? (k.sameMarketYoy >= 0 ? `+${k.sameMarketYoy.toFixed(1)}` : k.sameMarketYoy.toFixed(1)) : "—"}
        sub={`Published 2026 minus 2025 on ${k.sameMarketCount} markets that have both years.`}
      />
      <Kpi title="Capability uplift" value="All 9 up" sub="Each of the nine capability global averages rose from 2025 to 2026." />
    </div>
  );
}

function Kpi({
  title,
  value,
  sub,
  accent,
}: {
  title: string;
  value: string;
  sub: string;
  accent?: boolean;
}) {
  return (
    <Card>
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{title}</p>
      <p
        className="mt-2 text-3xl font-semibold md:text-4xl"
        style={accent ? { color: SYNGENTA_GREEN } : { color: "#0f172a" }}
      >
        {value}
      </p>
      <p className="mt-2 text-xs leading-relaxed text-slate-600">{sub}</p>
    </Card>
  );
}

export function Card({
  children,
  className,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <div
      className={`rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm md:p-6 ${className ?? ""}`}
      style={style}
    >
      {children}
    </div>
  );
}