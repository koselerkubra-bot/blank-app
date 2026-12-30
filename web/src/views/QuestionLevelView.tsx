import { useMemo, useState } from "react";
import { BiWidget } from "../components/BiWidget";
import { questionScores, markets, regions } from "../lib/data";

export function QuestionLevelView() {
  const [region, setRegion] = useState("");
  const [market, setMarket] = useState("");
  const rows = useMemo(() => {
    let r = questionScores;
    if (region) r = r.filter((x) => x.region === region);
    if (market) r = r.filter((x) => x.market === market);
    return r.slice(0, 200);
  }, [region, market]);

  return (
    <div className="grid grid-cols-12 gap-4">
      <BiWidget className="col-span-12" accentIndex={0} title="Question-level scores (GDM)" subtitle="Question scores joined to bank; filtered view shows first 200 rows. P-flag excluded from capability averages." bodyClassName="h-auto">
        <div className="mb-3 flex flex-wrap gap-3">
          <select className="rounded-md border px-2 py-2 text-sm" value={region} onChange={(e) => { setRegion(e.target.value); setMarket(""); }}>
            <option value="">All regions</option>
            {regions().map((r) => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
          <select className="rounded-md border px-2 py-2 text-sm" value={market} onChange={(e) => setMarket(e.target.value)}>
            <option value="">All markets</option>
            {markets.filter((m) => !region || m.region === region).map((m) => (
              <option key={m.id} value={m.market}>{m.market}</option>
            ))}
          </select>
        </div>
        <div className="max-h-[70vh] overflow-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-slate-50 text-slate-600">
              <tr>
                <th className="px-2 py-2">Market</th>
                <th className="px-2 py-2">Capability</th>
                <th className="px-2 py-2">Score</th>
                <th className="px-2 py-2">How set</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className="border-t">
                  <td className="px-2 py-1">{r.market}</td>
                  <td className="px-2 py-1">{r.capability}</td>
                  <td className="px-2 py-1 tabular-nums">{r.scoreUsed?.toFixed(1) ?? "—"}</td>
                  <td className="px-2 py-1 text-slate-600">{String(r.howSet ?? "").slice(0, 40)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </BiWidget>
    </div>
  );
}