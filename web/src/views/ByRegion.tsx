import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { Card } from "../components/KpiCards";
import { CAPABILITY_KEYS } from "../lib/capabilities";
import {
  areasForRegion,
  avg,
  capabilityLabels,
  marketLabel,
  markets,
  regions,
  round1,
} from "../lib/data";
import { heatmapCellInsight, marketInsight } from "../lib/insights";
import type { Market } from "../lib/types";

export function ByRegion({ onSelectMarket }: { onSelectMarket: (m: Market) => void }) {
  const [region, setRegion] = useState(regions()[0] ?? "");
  const [area, setArea] = useState<string>("");

  const slice = useMemo(() => {
    let s = markets.filter((m) => m.region === region);
    if (area) s = s.filter((m) => m.area === area);
    return s;
  }, [region, area]);

  const radarData = CAPABILITY_KEYS.map((k) => ({
    capability: capabilityLabels[k].replace("Influencer Mkt & Partnership", "Influencer").slice(0, 14),
    key: k,
    avg2026: round1(avg(slice.map((m) => m.capabilities2026[k])) ?? 0),
    avg2025: round1(avg(slice.map((m) => m.capabilities2025[k])) ?? 0),
  }));

  const ranked = [...slice].sort((a, b) => (b.score2026 ?? 0) - (a.score2026 ?? 0));

  const scatterData = slice.map((m) => ({
    name: marketLabel(m),
    market: m,
    x: m.globalRank,
    y: m.score2026 ?? 0,
    z: 80,
  }));

  const heatCaps = CAPABILITY_KEYS;
  const heatMarkets = ranked.slice(0, 20);

  return (
    <div className="space-y-4">
      <Card>
        <div className="flex flex-wrap gap-4">
          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-600">Region</span>
            <select
              className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              value={region}
              onChange={(e) => {
                setRegion(e.target.value);
                setArea("");
              }}
            >
              {regions().map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-600">Area (optional)</span>
            <select
              className="rounded-md border border-slate-300 px-3 py-2 text-sm"
              value={area}
              onChange={(e) => setArea(e.target.value)}
            >
              <option value="">All areas</option>
              {areasForRegion(region).map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </select>
          </label>
          <SliceStats slice={slice} />
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-2 text-sm font-semibold text-slate-700">Capability radar (slice average)</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#cbd5e1" />
                <PolarAngleAxis dataKey="capability" tick={{ fontSize: 9 }} />
                <Radar name="2025" dataKey="avg2025" stroke="#94a3b8" fill="#94a3b8" fillOpacity={0.25} />
                <Radar name="2026" dataKey="avg2026" stroke="#047857" fill="#047857" fillOpacity={0.35} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.[0]) return null;
                    const d = payload[0].payload as (typeof radarData)[0];
                    return (
                      <div className="rounded border bg-white p-2 text-xs shadow">
                        {d.capability}: 2025 avg {d.avg2025.toFixed(1)}, 2026 avg {d.avg2026.toFixed(1)} in{" "}
                        {area || region}.
                      </div>
                    );
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-2 text-sm font-semibold text-slate-700">Markets — rank vs score</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" dataKey="x" name="Global rank" reversed domain={[1, 63]} tick={{ fontSize: 10 }} />
                <YAxis type="number" dataKey="y" name="Score" domain={[0, 4]} tick={{ fontSize: 10 }} />
                <ZAxis type="number" dataKey="z" range={[40, 120]} />
                <Tooltip
                  cursor={{ strokeDasharray: "3 3" }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.[0]) return null;
                    const d = payload[0].payload as (typeof scatterData)[0];
                    return (
                      <div className="max-w-xs rounded border bg-white p-2 text-xs shadow">
                        {marketInsight(d.market)}
                      </div>
                    );
                  }}
                />
                <Scatter
                  data={scatterData}
                  fill="#047857"
                  onClick={(d) => {
                    const row = scatterData.find((s) => s.name === (d as { name?: string }).name);
                    if (row) onSelectMarket(row.market);
                  }}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card>
        <h2 className="mb-2 text-sm font-semibold text-slate-700">Heatmap — markets × capabilities (2026)</h2>
        <p className="mb-2 text-xs text-slate-500">Showing up to 20 markets in this slice. Hover cells for insight.</p>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-xs">
            <thead>
              <tr>
                <th className="sticky left-0 bg-white p-1 text-left">Market</th>
                {heatCaps.map((k) => (
                  <th key={k} className="p-1 font-normal text-slate-500" title={capabilityLabels[k]}>
                    {capabilityLabels[k].slice(0, 3)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {heatMarkets.map((m) => (
                <tr key={m.id}>
                  <td
                    className="sticky left-0 cursor-pointer bg-white p-1 font-medium text-emerald-900 hover:underline"
                    onClick={() => onSelectMarket(m)}
                  >
                    {marketLabel(m)}
                  </td>
                  {heatCaps.map((k) => {
                    const v = m.capabilities2026[k];
                    const bg = heatColor(v);
                    return (
                      <td
                        key={k}
                        className="p-1 text-center"
                        style={{ backgroundColor: bg }}
                        title={heatmapCellInsight(m, k, v)}
                      >
                        {v != null ? v.toFixed(1) : "—"}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <h2 className="mb-2 text-sm font-semibold text-slate-700">Ranked markets (bar)</h2>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={ranked.map((m) => ({
                name: marketLabel(m),
                score: m.score2026,
                market: m,
              }))}
              layout="vertical"
              margin={{ left: 12 }}
            >
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[0, 4]} tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 9 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.[0]) return null;
                  const d = payload[0].payload as { market: Market };
                  return (
                    <div className="max-w-xs rounded border bg-white p-2 text-xs shadow">
                      {marketInsight(d.market)}
                    </div>
                  );
                }}
              />
              <Bar
                dataKey="score"
                fill="#047857"
                radius={[0, 3, 3, 0]}
                onClick={(d) => {
                  const row = ranked.find((m) => marketLabel(m) === (d as { name?: string }).name);
                  if (row) onSelectMarket(row);
                }}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

function SliceStats({ slice }: { slice: Market[] }) {
  const overall = round1(avg(slice.map((m) => m.score2026Exact)) ?? 0);
  const same = slice.filter((m) => m.score2025 != null && m.score2026 != null);
  const yoy =
    same.length > 0
      ? round1(
          (avg(same.map((m) => m.score2026)) ?? 0) - (avg(same.map((m) => m.score2025)) ?? 0),
        )
      : null;
  return (
    <div className="ml-auto flex flex-wrap gap-4 text-sm">
      <StatBlock label="Markets" value={String(slice.length)} />
      <StatBlock label="Slice overall" value={overall.toFixed(1)} />
      {yoy != null && (
        <StatBlock label="Same-market YoY" value={yoy >= 0 ? `+${yoy.toFixed(1)}` : yoy.toFixed(1)} />
      )}
    </div>
  );
}

function StatBlock({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <span className="text-slate-500">{label}</span>
      <p className="text-lg font-semibold text-emerald-800">{value}</p>
    </div>
  );
}


function heatColor(v: number | null): string {
  if (v == null) return "#f8fafc";
  const t = Math.max(0, Math.min(1, v / 4));
  const r = Math.round(236 - t * 180);
  const g = Math.round(253 - t * 80);
  const b = Math.round(245 - t * 100);
  return `rgb(${r},${g},${b})`;
}