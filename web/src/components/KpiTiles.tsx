import { CAPABILITY_KEYS } from "../lib/capabilities";
import {
  avg,
  capabilityGlobalAverages,
  capabilityLabels,
  markets,
  geographicRegions,
  marketsForGeographicRegion,
  round1,
  globalKpis,
} from "../lib/data";
import {
  changeCountVs2025,
  groupMeanHalfUp,
  sameMarketOverallYoY,
  sameMarketYoYSet,
} from "../lib/stats";
import { DELTA_DOWN, DELTA_NEUTRAL, DELTA_UP } from "../lib/theme";
import { KPI_HELP } from "../lib/dashboardHelp";
import { HelpHover } from "./HelpHover";

export function KpiTiles() {
  const k = globalKpis();
  const same = sameMarketYoYSet(markets);
  const counts = changeCountVs2025(same);
  const cpOverall = groupMeanHalfUp(markets.map((m) => m.score2026Exact));
  const sameYoy = sameMarketOverallYoY(markets);
  const cap26 = capabilityGlobalAverages(2026);
  let weakestKey = CAPABILITY_KEYS[0];
  let weakestVal = Infinity;
  for (const key of CAPABILITY_KEYS) {
    const v = cap26[key];
    if (v != null && v < weakestVal) {
      weakestVal = v;
      weakestKey = key;
    }
  }
  // Compare geographic regions only (India is one market inside AMEA; excluding India-as-slice avoids a misleading “top region”).
  const regional = geographicRegions()
    .map((r) => {
      const slice = marketsForGeographicRegion(r);
      return {
        r,
        n: slice.length,
        a: round1(avg(slice.map((m) => m.score2026Exact)) ?? 0),
      };
    })
    .filter((x) => x.n >= 3);
  regional.sort((a, b) => b.a - a.a);
  const topRegion = regional[0];

  const tiles = [
    {
      label: "Markets assessed",
      value: String(k.marketCount),
      delta: "2026 cohort",
      up: true as boolean | null,
      tint: "bg-teal-50 border-teal-100",
    },
    {
      label: "Global overall",
      value: cpOverall?.toFixed(1) ?? "—",
      delta: `all ${k.marketCount} CP`,
      up: null,
      tint: "bg-sky-50 border-sky-100",
    },
    {
      label: "Same-market YoY",
      value:
        sameYoy != null
          ? `${sameYoy >= 0 ? "+" : ""}${sameYoy.toFixed(1)}`
          : "—",
      delta: `${same.length} markets · 1.8→2.2`,
      up: sameYoy != null ? sameYoy >= 0 : null,
      tint: "bg-violet-50 border-violet-100",
    },
    {
      label: "Improved vs 2025",
      value: String(counts.improved),
      delta: `${counts.down} down · same ${same.length}`,
      up: true,
      tint: "bg-emerald-50 border-emerald-100",
    },
    {
      label: "Top region",
      value: topRegion?.r ?? "—",
      delta: topRegion ? `${topRegion.a.toFixed(1)} avg · ${topRegion.n} mkts` : "",
      up: null,
      tint: "bg-amber-50 border-amber-100",
    },
    {
      label: "Weakest capability",
      value: weakestVal < Infinity ? weakestVal.toFixed(1) : "—",
      delta: capabilityLabels[weakestKey].replace("Influencer Mkt & Partnership", "Influencer").slice(0, 22),
      up: null,
      tint: "bg-rose-50 border-rose-100",
    },
  ];

  return (
    <div className="col-span-12 grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
      {tiles.map((t) => (
        <div
          key={t.label}
          className={`rounded-xl border p-4 shadow-sm ${t.tint}`}
        >
          <HelpHover
            as="p"
            help={KPI_HELP[t.label]?.label ?? ""}
            className="text-[10px] font-semibold uppercase tracking-wide text-slate-500 sm:text-xs"
          >
            {t.label}
          </HelpHover>
          <p className="mt-1 text-2xl font-bold text-slate-900 md:text-3xl">{t.value}</p>
          {t.delta && (
            <HelpHover
              as="span"
              help={KPI_HELP[t.label]?.delta ?? ""}
              className="mt-2 inline-flex items-center rounded-full px-2 py-0.5 text-[10px] font-semibold sm:text-xs"
              style={{
                backgroundColor:
                  t.up === true ? `${DELTA_UP}22` : t.up === false ? `${DELTA_DOWN}22` : `${DELTA_NEUTRAL}33`,
                color: t.up === true ? DELTA_UP : t.up === false ? DELTA_DOWN : "#475569",
              }}
            >
              {t.up === true ? "↑ " : t.up === false ? "↓ " : "— "}
              {t.delta}
            </HelpHover>
          )}
        </div>
      ))}
    </div>
  );
}