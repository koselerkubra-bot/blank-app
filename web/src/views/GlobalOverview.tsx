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
import { RegionalMapPanel } from "../components/RegionalMapPanel";
import { CAPABILITY_KEYS } from "../lib/capabilities";
import { CapabilityYoYPanel } from "../components/CapabilityYoYPanel";
import { globalMaturityTrend, marketsAboveScore, topMarkets } from "../lib/biStats";
import {
  avg,
  capabilityGlobalAverages,
  capabilityLabels,
  marketCount,
  markets,
  marketsForRegion,
  contextAllMarkets2026,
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
import type { Market } from "../lib/types";

import { capabilityMeanHalfUp, sameMarketYoYSet } from "../lib/stats";

export function GlobalOverview({
  onSelectMarket,
  onGoToRegion,
}: {
  onSelectMarket: (m: Market) => void;
  onGoToRegion?: (region: string) => void;
}) {
  const above20 = marketsAboveScore(2.0);
  const trend = globalMaturityTrend();
  const ctx63 = contextAllMarkets2026;
  const cap26 = capabilityGlobalAverages(2026);
  const cap25 = capabilityGlobalAverages(2025);
  const same41 = sameMarketYoYSet(markets);
  const radarData = CAPABILITY_KEYS.map((k) => ({
    cap: capabilityLabels[k].slice(0, 12),
    v2026: capabilityMeanHalfUp(same41, 2026, k) ?? 0,
    v2025: capabilityMeanHalfUp(same41, 2025, k) ?? 0,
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

  const paidMediaByRegion = regions()
    .filter((region) => region !== "LATAM")
    .map((region) => ({
      region: region.slice(0, 8),
      pct: round1((avg(marketsForRegion(region).map((m) => m.paidMediaShareDigital2026)) ?? 0) * 100),
    }))
    .filter((r) => r.pct > 0);

  return (
    <div className="grid grid-cols-12 gap-4 lg:gap-5">
      {ctx63 && (
        <p className="col-span-12 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700">
          <span className="font-semibold text-slate-900">All markets context:</span>{" "}
          {ctx63.dmmsCompleted2026} DMMMs completed in 2026 ({ctx63.cpCount} CP, {ctx63.seedsCount} Seeds), published
          overall <strong>{ctx63.overall2026.toFixed(1)}</strong> — not mixed into CP-only KPI tiles above.
        </p>
      )}
      <KpiTiles />

      <BiWidget
        className="col-span-12"
        accent="#2563eb"
        helpId="cap-spotlight"
        title="Capability averages — 2025 vs 2026 (same-market)"
        subtitle="Primary comparison uses CP markets with published 2025; third bar is all 45 CP markets in 2026 only."
        bodyClassName="h-auto"
      >
        <CapabilityYoYPanel />
      </BiWidget>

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
        className="col-span-12 lg:col-span-4"
        accentIndex={4}
        helpId="cap-radar"
        title="Nine capabilities — global radar"
        subtitle={`Same ${same41.length} CP markets with 2025; exact-mean then rounded once per capability.`}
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
        className="col-span-12"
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
