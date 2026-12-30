import { useMemo, useState } from "react";
import { BiWidget } from "../components/BiWidget";
import { globalMetricsRows, markets } from "../lib/data";
import { meanExact, halfUp1 } from "../lib/stats";

export function GlobalMetricsView() {
  const metrics = useMemo(() => [...new Set(globalMetricsRows.map((r) => r.metric))].sort(), []);
  const regions = useMemo(() => [...new Set(globalMetricsRows.map((r) => r.region))].sort(), []);
  const [metric, setMetric] = useState(metrics[0] ?? "");

  const heat = useMemo(() => {
    const out: { region: string; avg: number | null }[] = [];
    for (const region of regions) {
      const scores = globalMetricsRows.filter((r) => r.region === region && r.metric === metric).map((r) => r.score);
      out.push({ region, avg: halfUp1(meanExact(scores)) });
    }
    return out;
  }, [metric, regions]);

  return (
    <div className="grid grid-cols-12 gap-4">
      <BiWidget className="col-span-12" accentIndex={0} title="Global Metrics heatmap" subtitle="Average score by region (CP markets from Global Metrics sheet)." bodyClassName="h-auto">
        <select className="mb-3 rounded-md border px-2 py-2 text-sm" value={metric} onChange={(e) => setMetric(e.target.value)}>
          {metrics.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {heat.map((h) => (
            <div key={h.region} className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
              <span className="font-medium text-slate-800">{h.region}</span>
              <span className="float-right font-bold tabular-nums">{h.avg?.toFixed(1) ?? "—"}</span>
            </div>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-500">{markets.length} CP markets in scope; click-through market list by cell can be added in a later slice.</p>
      </BiWidget>
    </div>
  );
}