import { useMemo, useState } from "react";
import { Card } from "../components/KpiCards";
import { MarketFlags } from "../components/MarketFlags";
import { marketLabel, markets } from "../lib/data";
import { marketInsight } from "../lib/insights";
import type { Market } from "../lib/types";

export function ExploreMarkets({ onSelectMarket }: { onSelectMarket: (m: Market) => void }) {
  const [q, setQ] = useState("");
  const [regionFilter, setRegionFilter] = useState("");

  const filtered = useMemo(() => {
    const lower = q.trim().toLowerCase();
    return markets
      .filter((m) => !regionFilter || m.region === regionFilter)
      .filter((m) => {
        if (!lower) return true;
        const hay = `${m.market} ${m.bu} ${m.region} ${m.area}`.toLowerCase();
        return hay.includes(lower);
      })
      .sort((a, b) => a.globalRank - b.globalRank);
  }, [q, regionFilter]);

  const regionOpts = [...new Set(markets.map((m) => m.region))].sort();

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap gap-3">
          <label className="flex-1 min-w-[200px] text-sm">
            <span className="mb-1 block font-medium text-slate-600">Search markets</span>
            <input
              type="search"
              placeholder="Country, BU, region, area…"
              className="w-full rounded-md border border-slate-300 px-3 py-2"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-600">Region</span>
            <select
              className="rounded-md border border-slate-300 px-3 py-2"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
            >
              <option value="">All</option>
              {regionOpts.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="mt-2 text-xs text-slate-500">{filtered.length} markets · click a row for detail</p>
      </Card>

      <Card className="overflow-hidden p-0">
        <div className="max-h-[70vh] overflow-auto">
          <table className="w-full text-left text-sm">
            <thead className="sticky top-0 bg-slate-50 text-xs text-slate-600">
              <tr>
                <th className="px-3 py-2">#</th>
                <th className="px-3 py-2">Market</th>
                <th className="px-3 py-2">Region</th>
                <th className="px-3 py-2">2026</th>
                <th className="px-3 py-2">Δ 2025</th>
                <th className="px-3 py-2">Flags</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((m) => (
                <tr
                  key={m.id}
                  className="cursor-pointer border-t border-slate-100 hover:bg-emerald-50/60"
                  onClick={() => onSelectMarket(m)}
                  title={marketInsight(m)}
                >
                  <td className="px-3 py-2 text-slate-500">{m.globalRank}</td>
                  <td className="px-3 py-2 font-medium">{marketLabel(m)}</td>
                  <td className="px-3 py-2 text-slate-600">
                    {m.region}
                    {m.area ? ` · ${m.area}` : ""}
                  </td>
                  <td className="px-3 py-2">{m.score2026?.toFixed(1) ?? "—"}</td>
                  <td className="px-3 py-2">
                    {m.changeVs2025 != null
                      ? m.changeVs2025 >= 0
                        ? `+${m.changeVs2025.toFixed(1)}`
                        : m.changeVs2025.toFixed(1)
                      : "—"}
                  </td>
                  <td className="px-3 py-2">
                    <MarketFlags market={m} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}