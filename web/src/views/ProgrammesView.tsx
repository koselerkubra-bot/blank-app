import { BiWidget } from "../components/BiWidget";
import { marketLabel, markets, lighthouseMarkets } from "../lib/data";
import { groupMeanHalfUp, halfUp1 } from "../lib/stats";
import type { Market } from "../lib/types";

export function ProgrammesView({ onSelectMarket }: { onSelectMarket: (m: Market) => void }) {
  const ec = markets.filter((m) => m.entrepreneursClub);
  const ecAvg = groupMeanHalfUp(ec.map((m) => m.score2026Exact));
  const lhRows = lighthouseMarkets as { market: string; y2023: number; y2024: number; y2025: number; y2026: number; inAverages: boolean }[];

  return (
    <div className="grid grid-cols-12 gap-4">
      <BiWidget className="col-span-12" accentIndex={0} title="Lighthouse markets" subtitle="2023–2026 overall; averages use Lighthouse in averages = Yes (15 markets)." bodyClassName="h-auto">
        <table className="w-full text-sm">
          <thead className="text-xs text-slate-500">
            <tr>
              <th className="py-2 text-left">Market</th>
              <th>2023</th><th>2024</th><th>2025</th><th>2026</th>
            </tr>
          </thead>
          <tbody>
            {lhRows.map((r) => (
              <tr key={r.market} className="border-t">
                <td className="py-2">{r.market}</td>
                <td className="text-center">{fmt(r.y2023)}</td>
                <td className="text-center">{fmt(r.y2024)}</td>
                <td className="text-center">{fmt(r.y2025)}</td>
                <td className="text-center">{fmt(r.y2026)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </BiWidget>
      <BiWidget className="col-span-12" accentIndex={2} title="DM Entrepreneurs Club" subtitle="Brazil, Germany, France, Canada — group average 2026 overall." bodyClassName="h-auto">
        <p className="text-2xl font-bold text-slate-900">{ecAvg?.toFixed(1) ?? "—"} <span className="text-sm font-normal text-slate-500">avg overall</span></p>
        <ul className="mt-3 space-y-1 text-sm">
          {ec.map((m) => (
            <li key={m.id}>
              <button type="button" className="text-sky-800 hover:underline" onClick={() => onSelectMarket(m)}>
                {marketLabel(m)} — {m.score2026?.toFixed(1)}
              </button>
            </li>
          ))}
        </ul>
      </BiWidget>
    </div>
  );
}

function fmt(n: number | null | undefined) {
  return n != null ? halfUp1(n)?.toFixed(1) : "—";
}