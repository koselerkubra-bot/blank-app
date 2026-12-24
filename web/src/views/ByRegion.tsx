import { useEffect, useMemo, useState, type ReactNode } from "react";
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
import { BiWidget } from "../components/BiWidget";
import { CAPABILITY_KEYS } from "../lib/capabilities";
import {
  areasForRegion,
  avg,
  capabilityLabels,
  marketLabel,
  marketCount,
  markets,
  marketsForRegion,
  regions,
  reportingRegionForMarket,
  round1,
} from "../lib/data";
import { TrendDelta } from "../components/TrendDelta";
import { heatmapCellInsight, marketInsight } from "../lib/insights";
import { CAPABILITY_COLORS, YEAR_2025, regionColor } from "../lib/theme";
import type { CapabilityKey, Market } from "../lib/types";

export function ByRegion({
  onSelectMarket,
  initialRegion,
  onInitialRegionConsumed,
}: {
  onSelectMarket: (m: Market) => void;
  initialRegion?: string | null;
  onInitialRegionConsumed?: () => void;
}) {
  const [region, setRegion] = useState(regions()[0] ?? "");
  const [area, setArea] = useState<string>("");

  useEffect(() => {
    if (initialRegion && regions().includes(initialRegion)) {
      setRegion(initialRegion);
      setArea("");
      onInitialRegionConsumed?.();
    }
  }, [initialRegion, onInitialRegionConsumed]);

  const slice = useMemo(() => {
    let s = marketsForRegion(region);
    if (area) s = s.filter((m) => m.area === area);
    return s;
  }, [region, area]);

  const sliceAvg = round1(avg(slice.map((m) => m.score2026Exact)) ?? 0);
  const globalAvg = round1(avg(markets.map((m) => m.score2026Exact)) ?? 0);
  const accent = regionColor(region);

  const capCompare = CAPABILITY_KEYS.map((k) => ({
    key: k,
    name: capabilityLabels[k].replace("Influencer Mkt & Partnership", "Infl.").slice(0, 16),
    y2025: round1(avg(slice.map((m) => m.capabilities2025[k])) ?? 0),
    y2026: round1(avg(slice.map((m) => m.capabilities2026[k])) ?? 0),
    fill: CAPABILITY_COLORS[k],
  }));

  const radarData = CAPABILITY_KEYS.map((k) => ({
    capability: capabilityLabels[k].slice(0, 12),
    avg2026: round1(avg(slice.map((m) => m.capabilities2026[k])) ?? 0),
    avg2025: round1(avg(slice.map((m) => m.capabilities2025[k])) ?? 0),
  }));

  const ranked = [...slice].sort((a, b) => (b.score2026 ?? 0) - (a.score2026 ?? 0));
  const rankedBars = ranked.map((m) => ({
    name: marketLabel(m),
    score: m.score2026,
    market: m,
    fill: regionColor(reportingRegionForMarket(m)),
  }));

  const scatterData = slice.map((m) => ({
    name: marketLabel(m),
    market: m,
    x: m.globalRank,
    y: m.score2026 ?? 0,
    z: 100,
  }));

  const same = slice.filter((m) => m.score2025 != null && m.score2026 != null);
  const yoy =
    same.length > 0
      ? round1((avg(same.map((m) => m.score2026)) ?? 0) - (avg(same.map((m) => m.score2025)) ?? 0))
      : null;

  return (
    <div className="grid grid-cols-12 gap-4 lg:gap-5">
      <BiWidget
        className="col-span-12 xl:col-span-3"
        accent={accent}
        helpId="region-area-filter"
        title="Region & area"
        subtitle="Filters every widget on this page. Sticky on wide screens."
        bodyClassName="h-auto"
      >
        <label className="block text-sm">
          <span className="mb-1 block font-medium text-slate-600">Region</span>
          <select
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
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
          <span className="mb-1 block font-medium text-slate-600">Area</span>
          <select
            className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm"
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
        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <Stat label="Markets" value={String(slice.length)} />
          <Stat label="Slice avg" value={sliceAvg.toFixed(1)} accent={accent} />
          <Stat
            label="vs Global"
            value={<TrendDelta value={round1(sliceAvg - globalAvg)} className="text-lg font-bold" />}
          />
          {yoy != null && (
            <Stat label="YoY" value={<TrendDelta value={yoy} className="text-lg font-bold" />} />
          )}
        </dl>
      </BiWidget>

      <BiWidget
        className="col-span-12 xl:col-span-9"
        accentIndex={1}
        helpId="slice-cap-bars"
        title="Capability averages — 2025 vs 2026"
        subtitle="Simple average per capability in the selected slice."
        bodyClassName="h-72 md:h-80"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={capCompare} margin={{ bottom: 56 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 9 }} interval={0} angle={-35} textAnchor="end" height={64} />
            <YAxis domain={[0, 4]} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="y2025" name="2025" fill={YEAR_2025} />
            <Bar dataKey="y2026" name="2026">
              {capCompare.map((d) => (
                <Cell key={d.key} fill={d.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-5"
        accentIndex={2}
        helpId="slice-radar"
        title="Capability radar"
        subtitle="Slice profile vs 2025 baseline."
        bodyClassName="h-72"
      >
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={radarData}>
            <PolarGrid stroke="#cbd5e1" />
            <PolarAngleAxis dataKey="capability" tick={{ fontSize: 9 }} />
            <Radar name="2025" dataKey="avg2025" stroke={YEAR_2025} fill={YEAR_2025} fillOpacity={0.2} />
            <Radar name="2026" dataKey="avg2026" stroke={accent} fill={accent} fillOpacity={0.35} />
            <Tooltip />
          </RadarChart>
        </ResponsiveContainer>
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-4"
        accentIndex={3}
        helpId="rank-vs-score"
        title="Rank vs score"
        subtitle="Global rank (lower is better) vs 2026 overall. Click a point for detail."
        bodyClassName="h-72"
      >
        <ResponsiveContainer width="100%" height="100%">
          <ScatterChart margin={{ bottom: 8 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" dataKey="x" reversed domain={[1, marketCount]} tick={{ fontSize: 10 }} />
            <YAxis type="number" dataKey="y" domain={[0, 4]} tick={{ fontSize: 10 }} />
            <ZAxis type="number" dataKey="z" range={[60, 160]} />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const d = payload[0].payload as (typeof scatterData)[0];
                return (
                  <div className="max-w-xs rounded border bg-white p-2 text-xs shadow">
                    <p>{marketInsight(d.market)}</p>
                    <p className="mt-1 text-slate-500">Global avg {globalAvg.toFixed(1)}</p>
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
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-3"
        accentIndex={4}
        helpId="slice-ranking"
        title="Market ranking"
        subtitle="2026 overall in this slice."
        bodyClassName="h-72"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rankedBars} layout="vertical" margin={{ left: 0 }}>
            <XAxis type="number" domain={[0, 4]} tick={{ fontSize: 9 }} />
            <YAxis type="category" dataKey="name" width={88} tick={{ fontSize: 8 }} />
            <Tooltip />
            <Bar dataKey="score" radius={[0, 4, 4, 0]}>
              {rankedBars.map((d) => (
                <Cell key={d.name} fill={d.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </BiWidget>

      <BiWidget
        className="col-span-12"
        accentIndex={5}
        helpId="slice-heatmap"
        title="Heatmap — markets × capabilities"
        subtitle="2026 capability scores for every market in the slice."
        bodyClassName="h-auto"
      >
        <RegionHeatmap heatMarkets={ranked} heatCaps={CAPABILITY_KEYS} onSelectMarket={onSelectMarket} />
      </BiWidget>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: ReactNode;
  accent?: string;
}) {
  return (
    <div className="rounded-lg bg-slate-50 p-2">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="text-lg font-bold" style={accent ? { color: accent } : undefined}>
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
    <div className="max-h-[420px] overflow-auto">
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
                style={{ color: regionColor(reportingRegionForMarket(m)) }}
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