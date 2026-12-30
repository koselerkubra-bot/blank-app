import { useMemo, useState } from "react";
import { BiWidget } from "../components/BiWidget";
import { TrendDelta } from "../components/TrendDelta";
import { areasForRegion, marketLabel, markets, regions } from "../lib/data";
import { halfUp1, marketChangeRounded } from "../lib/stats";
import type { Market } from "../lib/types";

export function MoversView({ onSelectMarket }: { onSelectMarket: (m: Market) => void }) {
  const [region, setRegion] = useState("");
  const [area, setArea] = useState("");

  const slice = useMemo(() => {
    let s = markets;
    if (region) s = s.filter((m) => m.region === region);
    if (area) s = s.filter((m) => m.area === area);
    return s;
  }, [region, area]);

  const lowest = useMemo(() => pickLowest(slice, region), [slice, region]);
  const increases = useMemo(
    () =>
      [...slice]
        .filter((m) => {
          const c = marketChangeRounded(m);
          return typeof c === "number" && c > 0;
        })
        .sort((a, b) => (marketChangeRounded(b) as number) - (marketChangeRounded(a) as number))
        .slice(0, 8),
    [slice],
  );
  const decreases = useMemo(
    () =>
      [...slice]
        .filter((m) => {
          const c = marketChangeRounded(m);
          return typeof c === "number" && c < 0;
        })
        .sort((a, b) => (marketChangeRounded(a) as number) - (marketChangeRounded(b) as number))
        .slice(0, 8),
    [slice],
  );

  return (
    <div className="grid grid-cols-12 gap-4">
      <BiWidget className="col-span-12 lg:col-span-4" accentIndex={0} title="Filters" subtitle="Region and area apply to both mover views." bodyClassName="h-auto">
        <label className="block text-sm">
          <span className="font-medium text-slate-600">Region</span>
          <select className="mt-1 w-full rounded-md border px-2 py-2" value={region} onChange={(e) => { setRegion(e.target.value); setArea(""); }}>
            <option value="">All CP</option>
            {regions().map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </label>
        {region && (
          <label className="mt-3 block text-sm">
            <span className="font-medium text-slate-600">Area</span>
            <select className="mt-1 w-full rounded-md border px-2 py-2" value={area} onChange={(e) => setArea(e.target.value)}>
              <option value="">All areas</option>
              {areasForRegion(region).map((a) => (
                <option key={a} value={a}>{a}</option>
              ))}
            </select>
          </label>
        )}
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-8"
        accent="#e11d48"
        title="Highest and lowest (by 2026 overall)"
        subtitle={
          region === "Europe"
            ? "Europe: overall ≤ 1.7, lowest first; excludes Switzerland CP and Poland CP."
            : "Up to 6 markets, never more than half the region CP count; lowest scores first."
        }
        bodyClassName="h-auto"
      >
        <MoverTable rows={lowest} onSelect={onSelectMarket} />
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-6"
        accent="#059669"
        title="Top increases vs 2025"
        subtitle="Same-market rounded change; positive only."
        bodyClassName="h-auto"
      >
        <MoverTable rows={increases} onSelect={onSelectMarket} showChange />
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-6"
        accent="#dc2626"
        title="Top decreases vs 2025"
        subtitle="Negative change only (never padded with zero or gains)."
        bodyClassName="h-auto"
      >
        <MoverTable rows={decreases} onSelect={onSelectMarket} showChange />
      </BiWidget>
    </div>
  );
}

function pickLowest(slice: Market[], region: string): Market[] {
  if (region === "Europe") {
    return slice
      .filter((m) => m.market !== "Switzerland" && m.market !== "Poland")
      .filter((m) => (m.score2026 ?? 4) <= 1.7)
      .sort((a, b) => (a.score2026 ?? 0) - (b.score2026 ?? 0));
  }
  const maxN = region
    ? Math.min(6, Math.max(1, Math.floor(slice.filter((m) => m.region === region).length / 2)))
    : 6;
  return [...slice].sort((a, b) => (a.score2026 ?? 0) - (b.score2026 ?? 0)).slice(0, maxN);
}

function MoverTable({
  rows,
  onSelect,
  showChange,
}: {
  rows: Market[];
  onSelect: (m: Market) => void;
  showChange?: boolean;
}) {
  return (
    <table className="w-full text-sm">
      <thead className="text-xs text-slate-500">
        <tr>
          <th className="py-2 text-left">Market</th>
          <th className="py-2">2026</th>
          {showChange && <th className="py-2">Change</th>}
        </tr>
      </thead>
      <tbody>
        {rows.map((m) => (
          <tr key={m.id} className="cursor-pointer border-t hover:bg-slate-50" onClick={() => onSelect(m)}>
            <td className="py-2 font-medium">{marketLabel(m)}</td>
            <td className="py-2 text-center tabular-nums">{halfUp1(m.score2026)?.toFixed(1) ?? "—"}</td>
            {showChange && (
              <td className="py-2 text-center">
                <TrendDelta
                  value={
                    typeof marketChangeRounded(m) === "number"
                      ? (marketChangeRounded(m) as number)
                      : null
                  }
                />
              </td>
            )}
          </tr>
        ))}
      </tbody>
    </table>
  );
}