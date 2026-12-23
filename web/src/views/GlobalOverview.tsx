import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card, KpiCards } from "../components/KpiCards";
import { CAPABILITY_KEYS, SCORE_BANDS } from "../lib/capabilities";
import {
  avg,
  capabilityGlobalAverages,
  capabilityLabels,
  marketLabel,
  markets,
  regions,
  round1,
} from "../lib/data";
import {
  bandInsight,
  capabilityBarInsight,
  programmeInsight,
  regionBarInsight,
} from "../lib/insights";
import type { CapabilityKey, Market } from "../lib/types";

export function GlobalOverview({ onSelectMarket }: { onSelectMarket: (m: Market) => void }) {
  const regionalData = regions().map((region) => {
    const slice = markets.filter((m) => m.region === region);
    return {
      region,
      avg: round1(avg(slice.map((m) => m.score2026Exact)) ?? 0),
      count: slice.length,
    };
  });

  const cap25 = capabilityGlobalAverages(2025);
  const cap26 = capabilityGlobalAverages(2026);
  const capChart = CAPABILITY_KEYS.map((k) => ({
    key: k,
    name: capabilityLabels[k].replace("Marketing Automation", "Mkt Auto").replace("Influencer Mkt & Partnership", "Influencer"),
    y2025: cap25[k] != null ? round1(cap25[k]!) : null,
    y2026: cap26[k] != null ? round1(cap26[k]!) : null,
  }));

  const bandCounts = SCORE_BANDS.map((b) => ({
    band: b.label,
    count: markets.filter((m) => {
      const s = m.score2026 ?? 0;
      return s >= b.min && s < b.max;
    }).length,
  }));

  const dmsWith = markets.filter((m) => m.dms);
  const dmsWithout = markets.filter((m) => !m.dms);
  const progRows = [
    {
      programme: "DMS completed",
      withAvg: avg(dmsWith.map((m) => m.score2026)),
      withoutAvg: avg(dmsWithout.map((m) => m.score2026)),
      withN: dmsWith.length,
      withoutN: dmsWithout.length,
    },
    {
      programme: "LevelUp",
      withAvg: avg(markets.filter((m) => m.levelUp).map((m) => m.score2026)),
      withoutAvg: avg(markets.filter((m) => !m.levelUp).map((m) => m.score2026)),
      withN: markets.filter((m) => m.levelUp).length,
      withoutN: markets.filter((m) => !m.levelUp).length,
    },
  ];

  const withChange = markets.filter((m) => m.changeVs2025 != null) as (Market & {
    changeVs2025: number;
  })[];
  const topImprovers = [...withChange].sort((a, b) => b.changeVs2025 - a.changeVs2025).slice(0, 8);
  const topDecreases = [...withChange].sort((a, b) => a.changeVs2025 - b.changeVs2025).slice(0, 8);

  const regionColors = ["#047857", "#0d9488", "#14b8a6", "#10b981", "#059669", "#34d399"];

  return (
    <div className="space-y-6">
      <KpiCards />

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-700">Regional comparison (2026 overall)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={regionalData} margin={{ bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="region" angle={-25} textAnchor="end" height={60} tick={{ fontSize: 10 }} />
                <YAxis domain={[0, 3.5]} tick={{ fontSize: 11 }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.[0]) return null;
                    const d = payload[0].payload as (typeof regionalData)[0];
                    return (
                      <div className="max-w-xs rounded-lg border bg-white p-2 text-xs shadow">
                        {regionBarInsight(d.region, d.avg)}
                      </div>
                    );
                  }}
                />
                <Bar dataKey="avg" name="Avg score" radius={[4, 4, 0, 0]}>
                  {regionalData.map((_, i) => (
                    <Cell key={i} fill={regionColors[i % regionColors.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-700">Nine capabilities — global average</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={capChart} margin={{ bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 9 }} interval={0} angle={-35} textAnchor="end" height={70} />
                <YAxis domain={[0, 3]} tick={{ fontSize: 11 }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.[0]) return null;
                    const d = payload[0].payload as (typeof capChart)[0];
                    return (
                      <div className="max-w-xs rounded-lg border bg-white p-2 text-xs shadow">
                        {capabilityBarInsight(d.key as CapabilityKey, d.y2025, d.y2026)}
                      </div>
                    );
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="y2025" name="2025" fill="#94a3b8" />
                <Bar dataKey="y2026" name="2026" fill="#047857" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-700">Score-band distribution (2026)</h2>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={bandCounts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="band" tick={{ fontSize: 9 }} interval={0} angle={-20} textAnchor="end" height={50} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip
                  content={({ active, payload }) => {
                    if (!active || !payload?.[0]) return null;
                    const d = payload[0].payload as (typeof bandCounts)[0];
                    return (
                      <div className="rounded-lg border bg-white p-2 text-xs shadow">
                        {bandInsight(d.band, d.count)}
                      </div>
                    );
                  }}
                />
                <Bar dataKey="count" fill="#0f766e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-slate-700">Programmes (DMS & LevelUp)</h2>
          <div className="space-y-3">
            {progRows.map((row) => (
              <div
                key={row.programme}
                className="rounded-lg border border-slate-100 bg-slate-50 p-3"
                title={programmeInsight(
                  row.programme,
                  row.withAvg,
                  row.withoutAvg,
                  row.withN,
                  row.withoutN,
                )}
              >
                <p className="text-sm font-medium text-slate-800">{row.programme}</p>
                <p className="mt-1 text-xs text-slate-600">
                  With: <strong>{row.withAvg != null ? row.withAvg.toFixed(1) : "—"}</strong> ({row.withN}{" "}
                  markets) · Without:{" "}
                  <strong>{row.withoutAvg != null ? row.withoutAvg.toFixed(1) : "—"}</strong> ({row.withoutN})
                </p>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <MoverTable title="Top improvers (vs 2025)" rows={topImprovers} onSelectMarket={onSelectMarket} />
        <MoverTable title="Top decreases (vs 2025)" rows={topDecreases} onSelectMarket={onSelectMarket} />
      </div>
    </div>
  );
}

function MoverTable({
  title,
  rows,
  onSelectMarket,
}: {
  title: string;
  rows: Market[];
  onSelectMarket: (m: Market) => void;
}) {
  return (
    <Card>
      <h2 className="mb-3 text-sm font-semibold text-slate-700">{title}</h2>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs text-slate-500">
              <th className="py-2 pr-2">Market</th>
              <th className="py-2 pr-2">2026</th>
              <th className="py-2">Δ vs 2025</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => (
              <tr
                key={m.id}
                className="cursor-pointer border-b border-slate-50 hover:bg-emerald-50/50"
                onClick={() => onSelectMarket(m)}
                title={marketLabel(m)}
              >
                <td className="py-2 pr-2 font-medium">{marketLabel(m)}</td>
                <td className="py-2 pr-2">{m.score2026?.toFixed(1)}</td>
                <td className="py-2">
                  {m.changeVs2025 != null
                    ? m.changeVs2025 >= 0
                      ? `+${m.changeVs2025.toFixed(1)}`
                      : m.changeVs2025.toFixed(1)
                    : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}