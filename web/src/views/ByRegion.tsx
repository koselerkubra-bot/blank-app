import { useMemo, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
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
import { ChartCard } from "../components/ChartCard";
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
import { CAPABILITY_COLORS, YEAR_2025, regionColor } from "../lib/theme";
import type { CapabilityKey, Market } from "../lib/types";

export function ByRegion({ onSelectMarket }: { onSelectMarket: (m: Market) => void }) {
  const [region, setRegion] = useState(regions()[0] ?? "");
  const [area, setArea] = useState<string>("");

  const slice = useMemo(() => {
    let s = markets.filter((m) => m.region === region);
    if (area) s = s.filter((m) => m.area === area);
    return s;
  }, [region, area]);

  const sliceAvg = round1(avg(slice.map((m) => m.score2026Exact)) ?? 0);
  const globalAvg = round1(avg(markets.map((m) => m.score2026Exact)) ?? 0);

  const capCompare = CAPABILITY_KEYS.map((k) => ({
    key: k,
    name: capabilityLabels[k].replace("Influencer Mkt & Partnership", "Infl.").slice(0, 16),
    y2025: round1(avg(slice.map((m) => m.capabilities2025[k])) ?? 0),
    y2026: round1(avg(slice.map((m) => m.capabilities2026[k])) ?? 0),
    fill: CAPABILITY_COLORS[k],
  }));

  const radarData = CAPABILITY_KEYS.map((k) => ({
    capability: capabilityLabels[k].replace("Influencer Mkt & Partnership", "Influencer").slice(0, 14),
    key: k,
    avg2026: round1(avg(slice.map((m) => m.capabilities2026[k])) ?? 0),
    avg2025: round1(avg(slice.map((m) => m.capabilities2025[k])) ?? 0),
  }));

  const ranked = [...slice].sort((a, b) => (b.score2026 ?? 0) - (a.score2026 ?? 0));
  const rankedBars = ranked.map((m) => ({
    name: marketLabel(m),
    score: m.score2026,
    market: m,
    fill: regionColor(m.region),
  }));

  const scatterData = slice.map((m) => ({
    name: marketLabel(m),
    market: m,
    x: m.globalRank,
    y: m.score2026 ?? 0,
    z: 100,
    fill: regionColor(m.region),
  }));

  const heatCaps = CAPABILITY_KEYS;
  const heatMarkets = ranked;

  const accent = regionColor(region);

  return (
    <div className="grid gap-6 xl:grid-cols-[minmax(260px,320px)_1fr]">
      <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
        <Card>
          <h2 className="text-base font-semibold text-slate-800">Region selector</h2>
          <p className="mt-1 text-sm text-slate-600">
            Filter all charts on this page. Area narrows within the region&apos;s reimagine structure.
          </p>
          <label className="mt-4 block text-sm">
            <span className="mb-1 block font-medium text-slate-600">Region</span>
            <select
              className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm"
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
          <label className="mt-3 block text-sm">
            <span className="mb-1 block font-medium text-slate-600">Area (optional)</span>
            <select
              className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm"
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
          <SliceStats slice={slice} accent={accent} globalAvg={globalAvg} />
        </Card>
      </aside>

      <div className="space-y-6 min-w-0">
        <ChartCard
          title="Capability averages — 2025 vs 2026"
          subtitle="Simple average per capability within your selected slice. Each capability uses its own colour; compare movement from 2025 (slate) to 2026."
          tall
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={capCompare} margin={{ bottom: 56 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 9 }} interval={0} angle={-35} textAnchor="end" height={64} />
              <YAxis domain={[0, 4]} tick={{ fontSize: 11 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.[0]) return null;
                  const d = payload[0].payload as (typeof capCompare)[0];
                  return (
                    <div className="rounded border bg-white p-2 text-xs shadow">
                      <p>
                        {d.name}: 2025 {d.y2025.toFixed(1)}, 2026 {d.y2026.toFixed(1)} in {area || region}.
                      </p>
                      <p className="mt-1 text-slate-500">Slice overall: {sliceAvg.toFixed(1)} · Global: {globalAvg.toFixed(1)}</p>
                    </div>
                  );
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="y2025" name="2025" fill={YEAR_2025} />
              <Bar dataKey="y2026" name="2026">
                {capCompare.map((d) => (
                  <Cell key={d.key} fill={d.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <div className="grid gap-6 lg:grid-cols-2">
          <ChartCard
            title="Capability radar (slice profile)"
            subtitle="Average shape of the nine capabilities in this slice. Use to see which spokes lag vs the global pattern."
            tall
          >
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid stroke="#cbd5e1" />
                <PolarAngleAxis dataKey="capability" tick={{ fontSize: 9 }} />
                <Radar name="2025" dataKey="avg2025" stroke={YEAR_2025} fill={YEAR_2025} fillOpacity={0.2} />
                <Radar name="2026" dataKey="avg2026" stroke={accent} fill={accent} fillOpacity={0.35} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.[0]) return null;
                    const d = payload[0].payload as (typeof radarData)[0];
                    return (
                      <div className="rounded border bg-white p-2 text-xs shadow">
                        {d.capability}: 2025 {d.avg2025.toFixed(1)}, 2026 {d.avg2026.toFixed(1)}.
                        <br />
                        <span className="text-slate-500">Global 2026 avg for this cap varies by market — open a row for detail.</span>
                      </div>
                    );
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </ChartCard>

          <ChartCard
            title="Global rank vs overall score"
            subtitle="Each point is one market in the slice. Top-left is high rank (better). Click a point to open market detail."
            tall
          >
            <ResponsiveContainer width="100%" height="100%">
              <ScatterChart margin={{ bottom: 8, left: 4 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" dataKey="x" name="Rank" reversed domain={[1, 63]} tick={{ fontSize: 10 }} />
                <YAxis type="number" dataKey="y" name="Score" domain={[0, 4]} tick={{ fontSize: 10 }} />
                <ZAxis type="number" dataKey="z" range={[60, 160]} />
                <Tooltip
                  cursor={{ strokeDasharray: "3 3" }}
                  content={({ active, payload }) => {
                    if (!active || !payload?.[0]) return null;
                    const d = payload[0].payload as (typeof scatterData)[0];
                    return (
                      <div className="max-w-xs rounded border bg-white p-2 text-xs shadow">
                        <p>{marketInsight(d.market)}</p>
                        <p className="mt-1 text-slate-500">Global overall average: {globalAvg.toFixed(1)}</p>
                      </div>
                    );
                  }}
                />
                <Scatter
                  data={scatterData}
                  fill={accent}
                  onClick={(d) => {
                    const row = scatterData.find((s) => s.name === (d as { name?: string }).name);
                    if (row) onSelectMarket(row.market);
                  }}
                />
              </ScatterChart>
            </ResponsiveContainer>
          </ChartCard>
        </div>

        <ChartCard
          title="Market ranking — 2026 overall"
          subtitle="All markets in the slice, highest score first. Bar colour follows the market's region."
          tall
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={rankedBars} layout="vertical" margin={{ left: 4, right: 12 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[0, 4]} tick={{ fontSize: 10 }} />
              <YAxis type="category" dataKey="name" width={108} tick={{ fontSize: 9 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.[0]) return null;
                  const d = payload[0].payload as (typeof rankedBars)[0];
                  return (
                    <div className="max-w-xs rounded border bg-white p-2 text-xs shadow">
                      {marketInsight(d.market)}
                    </div>
                  );
                }}
              />
              <Bar
                dataKey="score"
                radius={[0, 4, 4, 0]}
                onClick={(d) => {
                  const row = ranked.find((m) => marketLabel(m) === (d as { name?: string }).name);
                  if (row) onSelectMarket(row);
                }}
              >
                {rankedBars.map((d) => (
                  <Cell key={d.name} fill={d.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Heatmap — markets × capabilities (2026)"
          subtitle="Every market in the slice; columns are all nine capabilities. Hover a cell for insight; click a market name for the detail drawer."
          chartClassName="h-auto"
        >
          <RegionHeatmap heatMarkets={heatMarkets} heatCaps={heatCaps} onSelectMarket={onSelectMarket} />
        </ChartCard>
      </div>
    </div>
  );
}

function SliceStats({
  slice,
  accent,
  globalAvg,
}: {
  slice: Market[];
  accent: string;
  globalAvg: number;
}) {
  const overall = round1(avg(slice.map((m) => m.score2026Exact)) ?? 0);
  const same = slice.filter((m) => m.score2025 != null && m.score2026 != null);
  const yoy =
    same.length > 0
      ? round1(
          (avg(same.map((m) => m.score2026)) ?? 0) - (avg(same.map((m) => m.score2025)) ?? 0),
        )
      : null;
  return (
    <dl className="mt-5 grid grid-cols-2 gap-3 border-t border-slate-100 pt-4 text-sm">
      <Stat label="Markets" value={String(slice.length)} />
      <Stat label="Slice overall" value={overall.toFixed(1)} accent={accent} />
      <Stat label="vs Global" value={`${(overall - globalAvg >= 0 ? "+" : "") + (overall - globalAvg).toFixed(1)}`} />
      {yoy != null && <Stat label="Same-mkt YoY" value={yoy >= 0 ? `+${yoy.toFixed(1)}` : yoy.toFixed(1)} />}
    </dl>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: string }) {
  return (
    <div>
      <dt className="text-slate-500">{label}</dt>
      <dd className="text-lg font-semibold" style={accent ? { color: accent } : { color: "#0f172a" }}>
        {value}
      </dd>
    </div>
  );
}

function RegionHeatmap({
  heatMarkets,
  heatCaps,
  onSelectMarket,
}: {
  heatMarkets: Market[];
  heatCaps: CapabilityKey[];
  onSelectMarket: (m: Market) => void;
}) {
  return (
    <div className="max-h-[480px] overflow-auto">
      <table className="min-w-full border-collapse text-xs">
        <thead className="sticky top-0 bg-white shadow-sm">
          <tr>
            <th className="sticky left-0 z-10 bg-white p-2 text-left">Market</th>
            {heatCaps.map((k) => (
              <th key={k} className="p-2 font-normal text-slate-500" title={capabilityLabels[k]}>
                {capabilityLabels[k].slice(0, 4)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {heatMarkets.map((m) => (
            <tr key={m.id} className="border-t border-slate-100">
              <td
                className="sticky left-0 z-10 cursor-pointer bg-white p-2 font-medium hover:underline"
                style={{ color: regionColor(m.region) }}
                onClick={() => onSelectMarket(m)}
              >
                {marketLabel(m)}
              </td>
              {heatCaps.map((k) => {
                const v = m.capabilities2026[k];
                return (
                  <td
                    key={k}
                    className="p-2 text-center"
                    style={{
                      backgroundColor: `color-mix(in srgb, ${CAPABILITY_COLORS[k]} ${Math.round(((v ?? 0) / 4) * 50)}%, white)`,
                    }}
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
  );
}