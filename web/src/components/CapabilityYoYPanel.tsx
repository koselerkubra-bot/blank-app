import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { CAPABILITY_KEYS } from "../lib/capabilities";
import { capabilityLabels, markets } from "../lib/data";
import {
  allCpMarkets2026,
  capabilityMeanHalfUp,
  compareLabel,
  sameMarketYoYSet,
} from "../lib/stats";
import { YEAR_2025, YEAR_2026 } from "../lib/theme";
import type { Market } from "../lib/types";

const ACCENT_2026_ALL = "#059669";

export function CapabilityYoYPanel({
  slice,
  subtitlePrefix,
}: {
  slice?: Market[];
  subtitlePrefix?: string;
}) {
  const all = slice ?? markets;
  const same = sameMarketYoYSet(all);
  const all2026 = allCpMarkets2026(all);

  const rows = CAPABILITY_KEYS.map((k) => ({
    key: k,
    name: capabilityLabels[k].replace("Influencer Marketing & Partnership", "Infl.").slice(0, 14),
    y2025: capabilityMeanHalfUp(same, 2025, k),
    y2026: capabilityMeanHalfUp(same, 2026, k),
    all2026: capabilityMeanHalfUp(all2026, 2026, k),
  }));

  const explain = compareLabel(same.length, all2026.length);
  const subtitle = `${subtitlePrefix ? subtitlePrefix + " · " : ""}${explain}. Averages use exact scores, rounded once to one decimal.`;

  return (
    <div>
      <p className="mb-2 text-xs leading-relaxed text-slate-600">{subtitle}</p>
      <div className="h-72 md:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={rows} margin={{ bottom: 56 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 9 }} interval={0} angle={-35} textAnchor="end" height={64} />
            <YAxis domain={[0, 4]} tick={{ fontSize: 11 }} />
            <Tooltip />
            <Legend wrapperStyle={{ fontSize: 11 }} />
            <Bar dataKey="y2025" name={`2025 (same ${same.length})`} fill={YEAR_2025} />
            <Bar dataKey="y2026" name={`2026 (same ${same.length})`} fill={YEAR_2026} />
            <Bar dataKey="all2026" name={`2026 (all ${all2026.length} CP)`} fill={ACCENT_2026_ALL} radius={[2, 2, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <CapabilityYoYTable rows={rows} sameN={same.length} allN={all2026.length} />
    </div>
  );
}

function CapabilityYoYTable({
  rows,
  sameN,
  allN,
}: {
  rows: { name: string; y2025: number | null; y2026: number | null; all2026: number | null }[];
  sameN: number;
  allN: number;
}) {
  return (
    <div className="mt-3 overflow-auto print:block">
      <table className="w-full text-left text-xs text-slate-700">
        <thead className="bg-slate-50 text-slate-500">
          <tr>
            <th className="px-2 py-1.5">Capability</th>
            <th className="px-2 py-1.5">2025 (same {sameN})</th>
            <th className="px-2 py-1.5">2026 (same {sameN})</th>
            <th className="px-2 py-1.5">2026 (all {allN} CP)</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name} className="border-t border-slate-100">
              <td className="px-2 py-1 font-medium">{r.name}</td>
              <td className="px-2 py-1 tabular-nums">{fmt(r.y2025)}</td>
              <td className="px-2 py-1 tabular-nums">{fmt(r.y2026)}</td>
              <td className="px-2 py-1 tabular-nums font-semibold text-emerald-800">{fmt(r.all2026)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function fmt(n: number | null) {
  return n != null ? n.toFixed(1) : "—";
}