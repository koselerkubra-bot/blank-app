import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BiWidget } from "../components/BiWidget";
import { KpiTiles } from "../components/KpiTiles";
import { ProgrammeIcon } from "../components/MarketFlags";
import { TrendDelta } from "../components/TrendDelta";
import { RegionalMapPanel } from "../components/RegionalMapPanel";
import { CAPABILITY_KEYS } from "../lib/capabilities";
import { capabilityTrendLines, globalMaturityTrend, marketsAboveScore, topMarkets } from "../lib/biStats";
import {
  avg,
  capabilityGlobalAverages,
  capabilityLabels,
  marketLabel,
  marketCount,
  markets,
  marketsForRegion,
  maturityHistorySubtitle,
  regions,
  round1,
} from "../lib/data";
import { capabilityBarInsight, programmeInsight, regionBarInsight } from "../lib/insights";
import {
  CAPABILITY_COLORS,
  PROGRAMME_STYLES,
  YEAR_2025,
  regionColor,
} from "../lib/theme";
import type { CapabilityKey, Market } from "../lib/types";

const TREND_LINES = [
  { key: "dmStrategy" as CapabilityKey, color: "#2563eb", name: "DM Strategy" },
  { key: "seoAio" as CapabilityKey, color: "#d97706", name: "SEO / AIO" },
  { key: "influencer" as CapabilityKey, color: "#e11d48", name: "Influencer" },
];

export function GlobalOverview({
  onSelectMarket,
  onGoToRegion,
}: {
  onSelectMarket: (m: Market) => void;
  onGoToRegion?: (region: string) => void;
}) {
  const above20 = marketsAboveScore(2.0);
  const trend = globalMaturityTrend();
  const capTrend = capabilityTrendLines();
  const cap26 = capabilityGlobalAverages(2026);
  const cap25 = capabilityGlobalAverages(2025);
  const radarData = CAPABILITY_KEYS.map((k) => ({
    cap: capabilityLabels[k].slice(0, 12),
    v2026: cap26[k] != null ? round1(cap26[k]!) : 0,
    v2025: cap25[k] != null ? round1(cap25[k]!) : 0,
  }));

  const capRank = CAPABILITY_KEYS.map((k) => ({
    name: capabilityLabels[k].replace("Marketing Automation", "Mkt Auto").slice(0, 18),
    score: cap26[k] ?? 0,
    key: k,
  })).sort((a, b) => b.score - a.score);

  const dmsWith = markets.filter((m) => m.dms);
  const dmsWithout = markets.filter((m) => !m.dms);
  const dmsDonut = [
    { name: "DMS completed", value: dmsWith.length, fill: PROGRAMME_STYLES.dms.hex },
    { name: "No DMS", value: dmsWithout.length, fill: "#cbd5e1" },
  ];
  const dmsAvgWith = avg(dmsWith.map((m) => m.score2026)) ?? 0;
  const dmsAvgWithout = avg(dmsWithout.map((m) => m.score2026)) ?? 0;

  const regionalData = regions().map((region) => {
    const slice = marketsForRegion(region);
    return {
      region: region.length > 10 ? region.slice(0, 9) + "…" : region,
      full: region,
      avg: round1(avg(slice.map((m) => m.score2026Exact)) ?? 0),
      color: regionColor(region),
    };
  });

  const topMkts = topMarkets(8);
  const withChange = markets.filter((m) => m.changeVs2025 != null) as (Market & { changeVs2025: number })[];
  const topImprovers = [...withChange].sort((a, b) => b.changeVs2025 - a.changeVs2025).slice(0, 6);

  const paidMediaByRegion = regions()
    .filter((region) => region !== "LATAM")
    .map((region) => ({
      region: region.slice(0, 8),
      pct: round1((avg(marketsForRegion(region).map((m) => m.paidMediaShareDigital2026)) ?? 0) * 100),
    }))
    .filter((r) => r.pct > 0);

  return (
    <div className="grid grid-cols-12 gap-4 lg:gap-5">
      <KpiTiles />

      <BiWidget
        className="col-span-12 lg:col-span-4"
        accentIndex={0}
        helpId="maturity-goal"
        title="Maturity goal — share above 2.0 overall"
        subtitle={`Percent of ${marketCount} CP markets with rounded 2026 overall score at or above 2.0 on the 0–4 scale.`}
        bodyClassName="h-56 md:h-64"
      >
        <div className="flex h-full items-center gap-2">
          <ResponsiveContainer width="50%" height="100%">
            <PieChart>
              <Pie
                data={[
                  { name: "≥ 2.0", value: above20.above, fill: "#0d9488" },
                  { name: "< 2.0", value: above20.total - above20.above, fill: "#e2e8f0" },
                ]}
                innerRadius="55%"
                outerRadius="85%"
                dataKey="value"
                startAngle={90}
                endAngle={-270}
              />
              <Tooltip formatter={(v) => [v, "Markets"]} />
            </PieChart>
          </ResponsiveContainer>
          <div>
            <p className="text-4xl font-bold text-teal-700">{above20.pct}%</p>
            <p className="text-sm text-slate-600">
              {above20.above} of {above20.total} markets
            </p>
          </div>
        </div>
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-5"
        accentIndex={1}
        helpId="global-trend"
        title="Global maturity trend"
        subtitle={maturityHistorySubtitle}
        bodyClassName="h-56 md:h-64"
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trend}>
            <defs>
              <linearGradient id="gTrend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#2563eb" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#2563eb" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="year" tick={{ fontSize: 11 }} />
            <YAxis domain={[1.2, 2.3]} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Area type="monotone" dataKey="overall" name="Overall" stroke="#2563eb" fill="url(#gTrend)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-3"
        accentIndex={2}
        helpId="dms-split"
        title="DMS programme split"
        subtitle={`Avg 2026: DMS ${dmsAvgWith.toFixed(1)} vs non-DMS ${dmsAvgWithout.toFixed(1)}.`}
        bodyClassName="h-56 md:h-64"
      >
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={dmsDonut} innerRadius={40} outerRadius={70} dataKey="value" label={({ name, percent }) =>
              `${name?.slice(0, 8)} ${((percent ?? 0) * 100).toFixed(0)}%`
            } labelLine={false}
            >
              {dmsDonut.map((e) => (
                <Cell key={e.name} fill={e.fill} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-5"
        accentIndex={3}
        helpId="cap-spotlight"
        title="Capability spotlight — 2025 vs 2026"
        subtitle="Global simple averages for DM Strategy, SEO / AIO, and Influencer (three lowest / highest movers for executives)."
        bodyClassName="h-72 md:h-80"
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={capTrend}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="year" />
            <YAxis domain={[1, 3.2]} tick={{ fontSize: 10 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            {TREND_LINES.map((s) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.name}
                stroke={s.color}
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-4"
        accentIndex={4}
        helpId="cap-radar"
        title="Nine capabilities — global radar"
        subtitle="2025 vs 2026 global averages on the nine DMMM capabilities (simple average per capability)."
        bodyClassName="h-72 md:h-80"
      >
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart data={radarData}>
            <PolarGrid stroke="#cbd5e1" />
            <PolarAngleAxis dataKey="cap" tick={{ fontSize: 9 }} />
            <Radar name="2025" dataKey="v2025" stroke={YEAR_2025} fill={YEAR_2025} fillOpacity={0.2} />
            <Radar name="2026" dataKey="v2026" stroke="#7c3aed" fill="#7c3aed" fillOpacity={0.3} />
            <Legend wrapperStyle={{ fontSize: 10 }} />
            <Tooltip />
          </RadarChart>
        </ResponsiveContainer>
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-3"
        accentIndex={5}
        helpId="regional-map"
        title="Regional score map"
        subtitle="Countries coloured by DMMM reporting region (2026 scope). Hover for market labels and averages; click a country in scope to open By Region."
        bodyClassName="min-h-[280px] h-72 md:h-80"
      >
        <RegionalMapPanel onRegionClick={onGoToRegion} />
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-6"
        accentIndex={6}
        helpId="top-markets"
        title="Top markets by 2026 overall"
        subtitle="Published global rank (of 63) for top CP markets. Click a bar to open market detail."
        bodyClassName="h-80"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={topMkts} layout="vertical" margin={{ left: 4 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" domain={[0, 4]} />
            <YAxis type="category" dataKey="name" width={96} tick={{ fontSize: 9 }} />
            <Tooltip />
            <Bar
              dataKey="score"
              radius={[0, 6, 6, 0]}
              onClick={(d) => {
                const row = topMkts.find((t) => t.name === (d as { name?: string }).name);
                if (row) onSelectMarket(row.market);
              }}
            >
              {topMkts.map((_, i) => (
                <Cell key={i} fill={["#0d9488", "#2563eb", "#7c3aed", "#0891b2", "#d97706", "#e11d48", "#059669", "#4f46e5"][i % 8]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-6"
        accentIndex={7}
        helpId="cap-ranking"
        title="Global capability ranking (2026)"
        subtitle="Horizontal bars show global average score per capability, highest first."
        bodyClassName="h-80"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={capRank} layout="vertical" margin={{ left: 8 }}>
            <CartesianGrid strokeDasharray="3 3" horizontal={false} />
            <XAxis type="number" domain={[0, 3.2]} />
            <YAxis type="category" dataKey="name" width={100} tick={{ fontSize: 9 }} />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const d = payload[0].payload as (typeof capRank)[0];
                return (
                  <div className="rounded border bg-white p-2 text-xs shadow">
                    {capabilityBarInsight(d.key, cap25[d.key], cap26[d.key])}
                  </div>
                );
              }}
            />
            <Bar dataKey="score" radius={[0, 6, 6, 0]}>
              {capRank.map((d) => (
                <Cell key={d.key} fill={CAPABILITY_COLORS[d.key]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-7"
        accent="#2563eb"
        helpId="regional-comparison"
        title="Regional comparison"
        subtitle="2026 overall simple average by DMMM region (CP only; AMEA includes India)."
        bodyClassName="h-64 md:h-72"
      >
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={regionalData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="region" tick={{ fontSize: 10 }} />
            <YAxis domain={[0, 3.5]} />
            <Tooltip
              content={({ active, payload }) => {
                if (!active || !payload?.[0]) return null;
                const d = payload[0].payload as (typeof regionalData)[0];
                return (
                  <div className="max-w-xs rounded border bg-white p-2 text-xs shadow">
                    {regionBarInsight(d.full, d.avg).split("\n").map((line, i) => (
                      <p key={i}>{line}</p>
                    ))}
                  </div>
                );
              }}
            />
            <Bar dataKey="avg" radius={[6, 6, 0, 0]}>
              {regionalData.map((d) => (
                <Cell key={d.full} fill={d.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-5"
        accent="#d97706"
        helpId="paid-media-share"
        title="Paid media share of digital"
        subtitle="2026 self-reported % by region where budget is shown in regional views (LATAM excluded). No currency amounts."
        bodyClassName="h-64 md:h-72"
      >
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={paidMediaByRegion}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="region" tick={{ fontSize: 9 }} />
            <YAxis tickFormatter={(v) => `${v}%`} />
            <Tooltip formatter={(v) => [`${v}%`, "Paid share"]} />
            <Line type="monotone" dataKey="pct" stroke="#d97706" strokeWidth={2} dot={{ fill: "#7c3aed", r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-6"
        accent="#e11d48"
        helpId="top-improvers"
        title="Top increases vs 2025"
        subtitle="Same-market change (rounded 2026 minus published 2025)."
        bodyClassName="h-auto min-h-0"
      >
        <MoverTable rows={topImprovers} onSelectMarket={onSelectMarket} />
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-6"
        accent="#0891b2"
        helpId="programme-compare"
        title="Programme comparison (DMS & LevelUp)"
        subtitle="Average 2026 overall with vs without programme flag."
        bodyClassName="h-auto"
      >
        <ProgrammeGrid />
      </BiWidget>
    </div>
  );
}

function ProgrammeGrid() {
  const rows = [
    { programme: "DMS completed", flag: "dms" as const, style: PROGRAMME_STYLES.dms },
    { programme: "LevelUp", flag: "levelUp" as const, style: PROGRAMME_STYLES.levelUp },
  ].map((p) => {
    const withM = markets.filter((m) => m[p.flag]);
    const withoutM = markets.filter((m) => !m[p.flag]);
    return {
      ...p,
      withAvg: avg(withM.map((m) => m.score2026)),
      withoutAvg: avg(withoutM.map((m) => m.score2026)),
      withN: withM.length,
      withoutN: withoutM.length,
    };
  });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {rows.map((row) => (
        <div
          key={row.programme}
          className="rounded-xl border border-slate-100 p-4"
          style={{ borderTopWidth: 4, borderTopColor: row.style.hex }}
          title={programmeInsight(row.programme, row.withAvg, row.withoutAvg, row.withN, row.withoutN)}
        >
          <div className="flex items-center gap-2">
            <ProgrammeIcon programmeKey={row.flag} size={24} />
            <p className="font-semibold text-slate-800">{row.programme}</p>
          </div>
          <p className="mt-2 text-2xl font-bold" style={{ color: row.style.hex }}>
            {row.withAvg?.toFixed(1) ?? "—"}
          </p>
          <p className="text-xs text-slate-500">with ({row.withN}) · without {row.withoutAvg?.toFixed(1) ?? "—"}</p>
        </div>
      ))}
    </div>
  );
}

function MoverTable({
  rows,
  onSelectMarket,
}: {
  rows: Market[];
  onSelectMarket: (m: Market) => void;
}) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-xs text-slate-500">
          <th className="pb-2">Market</th>
          <th className="pb-2">2026</th>
          <th className="pb-2">Δ</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((m) => {
          const ch = m.changeVs2025 ?? 0;
          return (
            <tr
              key={m.id}
              className="cursor-pointer border-t border-slate-100 hover:bg-slate-50"
              onClick={() => onSelectMarket(m)}
            >
              <td className="py-2 font-medium">{marketLabel(m)}</td>
              <td className="py-2">{m.score2026?.toFixed(1)}</td>
              <td className="py-2">
                <TrendDelta value={ch} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}