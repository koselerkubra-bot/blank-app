import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { ChartCard } from "../components/ChartCard";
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
import {
  CAPABILITY_COLORS,
  PROGRAMME_STYLES,
  SCORE_BAND_COLORS,
  YEAR_2025,
  YOY_DOWN,
  YOY_UP,
  regionColor,
} from "../lib/theme";
import type { CapabilityKey, Market } from "../lib/types";

export function GlobalOverview({ onSelectMarket }: { onSelectMarket: (m: Market) => void }) {
  const regionalData = regions().map((region) => {
    const slice = markets.filter((m) => m.region === region);
    return {
      region,
      avg: round1(avg(slice.map((m) => m.score2026Exact)) ?? 0),
      count: slice.length,
      color: regionColor(region),
    };
  });

  const cpMarkets = markets.filter((m) => m.bu === "CP");
  const seedsMarkets = markets.filter((m) => m.bu === "Seeds");
  const buSummary = [
    {
      bu: "CP",
      count: cpMarkets.length,
      avg2026: round1(avg(cpMarkets.map((m) => m.score2026Exact)) ?? 0),
      color: "#2563eb",
    },
    {
      bu: "Seeds",
      count: seedsMarkets.length,
      avg2026: round1(avg(seedsMarkets.map((m) => m.score2026Exact)) ?? 0),
      color: "#7c3aed",
    },
  ];

  const cap25 = capabilityGlobalAverages(2025);
  const cap26 = capabilityGlobalAverages(2026);
  const capChart = CAPABILITY_KEYS.map((k) => ({
    key: k,
    name: capabilityLabels[k].replace("Marketing Automation", "Mkt Auto").replace("Influencer Mkt & Partnership", "Influencer"),
    y2025: cap25[k] != null ? round1(cap25[k]!) : null,
    y2026: cap26[k] != null ? round1(cap26[k]!) : null,
    fill: CAPABILITY_COLORS[k],
  }));

  const sortedCaps = [...capChart].sort((a, b) => (b.y2026 ?? 0) - (a.y2026 ?? 0));
  const strongest = sortedCaps[0];
  const weakest = sortedCaps[sortedCaps.length - 1];

  const bandCounts = SCORE_BANDS.map((b, i) => ({
    band: b.label,
    count: markets.filter((m) => {
      const s = m.score2026 ?? 0;
      return s >= b.min && s < b.max;
    }).length,
    fill: SCORE_BAND_COLORS[i],
  }));

  const programmeDefs = [
    { flag: "dms" as const, label: "DMS completed", style: PROGRAMME_STYLES.dms },
    { flag: "levelUp" as const, label: "LevelUp", style: PROGRAMME_STYLES.levelUp },
    { flag: "lighthouse" as const, label: "Lighthouse", style: PROGRAMME_STYLES.lighthouse },
    { flag: "entrepreneursClub" as const, label: "Entrepreneurs Club", style: PROGRAMME_STYLES.entrepreneursClub },
  ];
  const progChart = programmeDefs.map((p) => {
    const withM = markets.filter((m) => m[p.flag]);
    const withoutM = markets.filter((m) => !m[p.flag]);
    return {
      programme: p.label,
      short: p.style.short,
      withAvg: avg(withM.map((m) => m.score2026)),
      withoutAvg: avg(withoutM.map((m) => m.score2026)),
      withN: withM.length,
      withoutN: withoutM.length,
      color: p.style.hex,
    };
  });

  const paidMediaByRegion = regions()
    .map((region) => {
      const slice = markets.filter((m) => m.region === region);
      const share = avg(slice.map((m) => m.paidMediaShareDigital2026));
      return {
        region,
        pct: share != null ? round1(share * 100) : null,
        color: regionColor(region),
      };
    })
    .filter((r) => r.pct != null);

  const heatRegions = regions();
  const heatCaps = CAPABILITY_KEYS.slice(0, 6);
  const regionHeat = heatRegions.map((region) => {
    const slice = markets.filter((m) => m.region === region);
    const row: Record<string, string | number> = { region, color: regionColor(region) };
    for (const k of heatCaps) {
      row[k] = round1(avg(slice.map((m) => m.capabilities2026[k])) ?? 0);
    }
    return row;
  });

  const withChange = markets.filter((m) => m.changeVs2025 != null) as (Market & {
    changeVs2025: number;
  })[];
  const topImprovers = [...withChange].sort((a, b) => b.changeVs2025 - a.changeVs2025).slice(0, 10);
  const topDecreases = [...withChange].sort((a, b) => a.changeVs2025 - b.changeVs2025).slice(0, 10);

  return (
    <div className="space-y-8">
      <section>
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-slate-500">Headline KPIs</h2>
        <KpiCards />
      </section>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard
          title="Regional comparison — 2026 overall score"
          subtitle="Simple average of each region’s market overall scores (exact values, displayed rounded). Lower scores indicate more capability gaps at regional level."
          tall
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={regionalData} margin={{ bottom: 48, top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="region" angle={-20} textAnchor="end" height={56} tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 3.5]} tick={{ fontSize: 11 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.[0]) return null;
                  const d = payload[0].payload as (typeof regionalData)[0];
                  const lines = regionBarInsight(d.region, d.avg).split("\n");
                  return (
                    <div className="max-w-sm rounded-lg border bg-white p-3 text-xs shadow-lg">
                      <p>{lines[0]}</p>
                      {lines[1] ? <p className="mt-1 text-slate-500">{lines[1]}</p> : null}
                    </div>
                  );
                }}
              />
              <Bar dataKey="avg" name="Avg 2026" radius={[6, 6, 0, 0]}>
                {regionalData.map((d) => (
                  <Cell key={d.region} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Crop Protection vs Seeds — 2026 overall"
          subtitle="Each market is one country/BU pair. Overall score is the simple average of the nine capability scores (not a flat average of every questionnaire row)."
          tall
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={buSummary} margin={{ top: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="bu" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 3.5]} tick={{ fontSize: 11 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.[0]) return null;
                  const d = payload[0].payload as (typeof buSummary)[0];
                  return (
                    <div className="rounded-lg border bg-white p-2 text-xs shadow">
                      {d.bu}: {d.count} markets, average {d.avg2026.toFixed(1)} in 2026.
                      <br />
                      <span className="text-slate-500">Global overall: {round1(avg(markets.map((m) => m.score2026Exact)) ?? 0).toFixed(1)}</span>
                    </div>
                  );
                }}
              />
              <Bar dataKey="avg2026" name="Avg 2026" radius={[6, 6, 0, 0]}>
                {buSummary.map((d) => (
                  <Cell key={d.bu} fill={d.color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="border-l-4" style={{ borderLeftColor: strongest?.fill }}>
          <p className="text-xs font-medium uppercase text-slate-500">Strongest capability globally</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">{capabilityLabels[strongest.key as CapabilityKey]}</p>
          <p className="mt-1 text-3xl font-bold" style={{ color: strongest.fill }}>
            {strongest.y2026?.toFixed(1)}
          </p>
          <p className="mt-2 text-sm text-slate-600">2026 global simple average across 63 markets.</p>
        </Card>
        <Card className="border-l-4" style={{ borderLeftColor: weakest?.fill }}>
          <p className="text-xs font-medium uppercase text-slate-500">Areas to develop (weakest capability)</p>
          <p className="mt-1 text-xl font-semibold text-slate-900">{capabilityLabels[weakest.key as CapabilityKey]}</p>
          <p className="mt-1 text-3xl font-bold" style={{ color: weakest.fill }}>
            {weakest.y2026?.toFixed(1)}
          </p>
          <p className="mt-2 text-sm text-slate-600">Lowest global average — typical focus for training and LevelUp design.</p>
        </Card>
      </div>

      <ChartCard
        title="Nine capability scores — global average"
        subtitle="Simple average of included questions per capability; overall score is the average of these nine capabilities, not all questions. Bars use a distinct colour per capability; compare 2025 (slate) to 2026 (capability hue)."
        tall
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={capChart} margin={{ bottom: 64 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-32} textAnchor="end" height={72} />
            <YAxis domain={[0, 3.2]} tick={{ fontSize: 11 }} />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const d = payload[0].payload as (typeof capChart)[0];
                return (
                  <div className="max-w-xs rounded-lg border bg-white p-2 text-xs shadow">
                    <p>{capabilityBarInsight(d.key as CapabilityKey, d.y2025, d.y2026)}</p>
                    <p className="mt-1 text-slate-500">Global 2026 average: {d.y2026?.toFixed(1)}</p>
                  </div>
                );
              }}
            />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="y2025" name="2025" fill={YEAR_2025} radius={[4, 4, 0, 0]} />
            <Bar dataKey="y2026" name="2026" radius={[4, 4, 0, 0]}>
              {capChart.map((d) => (
                <Cell key={d.key} fill={d.fill} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <div className="grid gap-6 xl:grid-cols-3">
        <ChartCard
          className="xl:col-span-1"
          title="Score-band distribution"
          subtitle="How many markets fall in each half-point band of the rounded 2026 overall score (0–4 scale)."
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={bandCounts}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="band" tick={{ fontSize: 8 }} interval={0} angle={-28} textAnchor="end" height={52} />
              <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.[0]) return null;
                  const d = payload[0].payload as (typeof bandCounts)[0];
                  return (
                    <div className="rounded-lg border bg-white p-2 text-xs shadow">{bandInsight(d.band, d.count)}</div>
                  );
                }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {bandCounts.map((d) => (
                  <Cell key={d.band} fill={d.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          className="xl:col-span-2"
          title="Programme comparison — with vs without"
          subtitle="Average 2026 overall for markets with each flag vs those without. DMS and LevelUp are programmes; Lighthouse and Entrepreneurs Club are shown for context (not averaged as programmes in external decks)."
          tall
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={progChart} margin={{ bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="short" tick={{ fontSize: 11 }} />
              <YAxis domain={[0, 3.5]} tick={{ fontSize: 11 }} />
              <Tooltip
                content={({ active, payload }) => {
                  if (!active || !payload?.[0]) return null;
                  const d = payload[0].payload as (typeof progChart)[0];
                  return (
                    <div className="max-w-xs rounded-lg border bg-white p-2 text-xs shadow">
                      {programmeInsight(d.programme, d.withAvg, d.withoutAvg, d.withN, d.withoutN)}
                    </div>
                  );
                }}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="withAvg" name="With programme" radius={[4, 4, 0, 0]}>
                {progChart.map((d) => (
                  <Cell key={d.programme} fill={d.color} />
                ))}
              </Bar>
              <Bar dataKey="withoutAvg" name="Without" fill="#cbd5e1" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <ChartCard
          title="Paid media share of digital by region (2026, %)"
          subtitle="Self-reported share of digital spend allocated to paid media. Percentages only — no currency or budget amounts are shown in this dashboard."
          tall
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={paidMediaByRegion} margin={{ bottom: 40 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="region" angle={-18} textAnchor="end" height={48} tick={{ fontSize: 10 }} />
              <YAxis tickFormatter={(v) => `${v}%`} domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(v) => [`${Number(v)}%`, "Paid media share of digital"]}
                labelFormatter={(l) => {
                  const g = round1((avg(markets.map((m) => m.paidMediaShareDigital2026)) ?? 0) * 100);
                  return `${l} — global avg ${g}% where reported`;
                }}
              />
              <Line type="monotone" dataKey="pct" stroke="#4338ca" strokeWidth={2} dot={{ r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Regional capability heatmap (thumbnail)"
          subtitle="Average 2026 capability scores by region for six capabilities. Open By Region for the full market × capability grid."
        >
          <div className="h-full overflow-x-auto text-[11px]">
            <table className="min-w-full border-collapse">
              <thead>
                <tr className="text-slate-500">
                  <th className="p-1 text-left">Region</th>
                  {heatCaps.map((k) => (
                    <th key={k} className="p-1" title={capabilityLabels[k]}>
                      {capabilityLabels[k].slice(0, 4)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {regionHeat.map((row) => (
                  <tr key={row.region as string}>
                    <td className="p-1 font-medium" style={{ color: row.color as string }}>
                      {row.region as string}
                    </td>
                    {heatCaps.map((k) => (
                      <td
                        key={k}
                        className="p-1 text-center"
                        style={{
                          backgroundColor: `color-mix(in srgb, ${CAPABILITY_COLORS[k]} ${Math.round(((row[k] as number) / 4) * 55)}%, white)`,
                        }}
                      >
                        {(row[k] as number).toFixed(1)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </ChartCard>
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <MoverTable
          title="Top increases vs 2025"
          subtitle="Same-market change (rounded 2026 minus published 2025). Warm colour = increase."
          rows={topImprovers}
          onSelectMarket={onSelectMarket}
        />
        <MoverTable
          title="Top decreases vs 2025"
          subtitle="Largest negative movers on the same-market basis. Cool colour = decrease."
          rows={topDecreases}
          onSelectMarket={onSelectMarket}
        />
      </div>
    </div>
  );
}

function MoverTable({
  title,
  subtitle,
  rows,
  onSelectMarket,
}: {
  title: string;
  subtitle: string;
  rows: Market[];
  onSelectMarket: (m: Market) => void;
}) {
  return (
    <ChartCard title={title} subtitle={subtitle} chartClassName="h-auto min-h-0">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b text-xs text-slate-500">
              <th className="py-2 pr-2">Market</th>
              <th className="py-2 pr-2">2026</th>
              <th className="py-2">Change vs 2025</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((m) => {
              const ch = m.changeVs2025 ?? 0;
              const color = ch > 0 ? YOY_UP : ch < 0 ? YOY_DOWN : "#64748b";
              return (
                <tr
                  key={m.id}
                  className="cursor-pointer border-b border-slate-50 hover:bg-slate-50"
                  onClick={() => onSelectMarket(m)}
                >
                  <td className="py-2.5 pr-2 font-medium">{marketLabel(m)}</td>
                  <td className="py-2.5 pr-2">{m.score2026?.toFixed(1)}</td>
                  <td className="py-2.5 font-semibold" style={{ color }}>
                    {m.changeVs2025 != null
                      ? m.changeVs2025 >= 0
                        ? `+${m.changeVs2025.toFixed(1)}`
                        : m.changeVs2025.toFixed(1)
                      : "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </ChartCard>
  );
}