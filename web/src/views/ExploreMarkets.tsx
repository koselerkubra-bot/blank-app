import { useMemo, useState } from "react";
import { BiWidget } from "../components/BiWidget";
import { Card } from "../components/KpiCards";
import { MarketFlags } from "../components/MarketFlags";
import { marketCount, marketLabel, markets, regions, reportingRegionForMarket } from "../lib/data";
import { WIDGET_HELP } from "../lib/dashboardHelp";
import { HelpHover } from "../components/HelpHover";
import { TrendDelta } from "../components/TrendDelta";
import { NewMarketBadge, ProvisionalStar } from "../components/MarketBadges";
import { marketChangeRounded } from "../lib/stats";
import { marketInsight } from "../lib/insights";
import type { Market } from "../lib/types";

export function ExploreMarkets({ onSelectMarket }: { onSelectMarket: (m: Market) => void }) {
  const [q, setQ] = useState("");
  const [regionFilter, setRegionFilter] = useState("");

  const filtered = useMemo(() => {
    const lower = q.trim().toLowerCase();
    return markets
      .filter((m) => !regionFilter || reportingRegionForMarket(m) === regionFilter)
      .filter((m) => {
        if (!lower) return true;
        const hay = `${m.market} ${m.bu} ${m.region} ${m.area}`.toLowerCase();
        return hay.includes(lower);
      })
      .sort((a, b) => a.globalRank - b.globalRank);
  }, [q, regionFilter]);

  const regionOpts = regions();

  return (
    <div className="grid grid-cols-12 gap-4 lg:gap-5">
      <Card className="col-span-12">
        <HelpHover
          as="h2"
          help={WIDGET_HELP["explore-search"]!.title}
          className="text-base font-semibold text-slate-800"
        >
          Search and filter
        </HelpHover>
        <HelpHover
          as="p"
          help={WIDGET_HELP["explore-search"]!.subtitle}
          className="mt-1 text-sm text-slate-600"
        >
          Narrow the list by text or region. Sorted by published global rank (of 63).
        </HelpHover>
        <div className="mt-4 flex flex-wrap gap-4">
          <label className="min-w-[240px] flex-1 text-sm">
            <span className="mb-1 block font-medium text-slate-600">Search</span>
            <input
              type="search"
              placeholder="Country, BU, region, area…"
              className="w-full rounded-md border border-slate-300 px-3 py-2.5"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
          </label>
          <label className="text-sm">
            <span className="mb-1 block font-medium text-slate-600">Region</span>
            <select
              className="rounded-md border border-slate-300 px-3 py-2.5"
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
            >
              <option value="">All regions</option>
              {regionOpts.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </label>
        </div>
      </Card>

      <BiWidget
        className="col-span-12"
        accentIndex={2}
        helpId="explore-table"
        title="All CP markets — 2026 results"
        subtitle={`${filtered.length} of ${marketCount} CP markets shown. Programme icons from GDM flagship pack. Click a row for detail.`}
        bodyClassName="h-auto"
      >
        <MarketsTable filtered={filtered} onSelectMarket={onSelectMarket} />
      </BiWidget>
    </div>
  );
}

function MarketsTable({
  filtered,
  onSelectMarket,
}: {
  filtered: Market[];
  onSelectMarket: (m: Market) => void;
}) {
  return (
    <div className="max-h-[75vh] overflow-auto">
      <table className="w-full text-left text-sm">
        <thead className="sticky top-0 z-10 bg-slate-50 text-xs text-slate-600 shadow-sm">
          <tr>
            <th className="px-3 py-3">Global rank (of 63)</th>
            <th className="px-3 py-3">Market</th>
            <th className="px-3 py-3">Region / Area</th>
            <th className="px-3 py-3">2026</th>
            <th className="px-3 py-3">Change vs 2025</th>
            <th className="px-3 py-3">Programmes</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((m) => {
            return (
              <tr
                key={m.id}
                className="cursor-pointer border-t border-slate-100 hover:bg-slate-50"
                onClick={() => onSelectMarket(m)}
                title={marketInsight(m)}
              >
                <td className="px-3 py-3 text-slate-500">{m.globalRank}</td>
                <td className="px-3 py-3 font-medium">
                  {marketLabel(m)}
                  <ProvisionalStar market={m} />
                  <NewMarketBadge market={m} />
                </td>
                <td className="px-3 py-3 text-slate-600">
                  {reportingRegionForMarket(m)}
                  {m.area && reportingRegionForMarket(m) !== m.area ? ` · ${m.area}` : ""}
                </td>
                <td className="px-3 py-3">{m.score2026?.toFixed(1) ?? "—"}</td>
                <td className="px-3 py-3">
                  {marketChangeRounded(m) === "new" ? (
                    <span className="text-xs font-semibold uppercase text-violet-700">new</span>
                  ) : (
                    <TrendDelta
                      value={
                        typeof marketChangeRounded(m) === "number"
                          ? (marketChangeRounded(m) as number)
                          : m.changeVs2025
                      }
                    />
                  )}
                </td>
                <td className="px-3 py-3">
                  <MarketFlags market={m} size="md" />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}