import { useMemo, useState } from "react";
import { BiWidget } from "../components/BiWidget";
import { CAPABILITY_KEYS } from "../lib/capabilities";
import { capabilityLabels, marketLabel, markets } from "../lib/data";
import { halfUp1 } from "../lib/stats";
import type { CapabilityKey, Market } from "../lib/types";
import { CapabilityYoYPanel } from "../components/CapabilityYoYPanel";

const BANDS = [
  { id: "lt1", label: "< 1.0", test: (s: number) => s < 1 },
  { id: "b12", label: "1.0 – 1.9", test: (s: number) => s >= 1 && s < 2 },
  { id: "b23", label: "2.0 – 2.9", test: (s: number) => s >= 2 && s < 3 },
  { id: "gte3", label: "≥ 3.0", test: (s: number) => s >= 3 },
] as const;

export function CapabilitiesView({ onSelectMarket }: { onSelectMarket: (m: Market) => void }) {
  const [cap, setCap] = useState<CapabilityKey>("seoAio");
  const [bandId, setBandId] = useState<string | null>(null);

  const bandCounts = useMemo(() => {
    const counts = BANDS.map((b) => ({ ...b, count: 0, markets: [] as Market[] }));
    for (const m of markets) {
      const raw = m.capabilities2026[cap];
      const s = halfUp1(raw);
      if (s == null) continue;
      for (const b of counts) {
        if (b.test(s)) {
          b.count++;
          b.markets.push(m);
          break;
        }
      }
    }
    return counts;
  }, [cap]);

  const selected = bandCounts.find((b) => b.id === bandId)?.markets ?? [];

  return (
    <div className="grid grid-cols-12 gap-4">
      <BiWidget className="col-span-12" accentIndex={0} title="Capability averages (global CP)" subtitle="Same-market 2025 vs 2026 with all-45 2026 column." bodyClassName="h-auto">
        <CapabilityYoYPanel />
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-5"
        accentIndex={2}
        title="Score bands (2026)"
        subtitle="Counts of CP markets by rounded 2026 capability score. Click a band to list markets (LevelUp targeting)."
        bodyClassName="h-auto"
      >
        <label className="text-sm font-medium text-slate-700">
          Capability
          <select className="mt-1 block w-full rounded-md border px-2 py-2" value={cap} onChange={(e) => { setCap(e.target.value as CapabilityKey); setBandId(null); }}>
            {CAPABILITY_KEYS.map((k) => (
              <option key={k} value={k}>{capabilityLabels[k]}</option>
            ))}
          </select>
        </label>
        <div className="mt-4 grid grid-cols-2 gap-2">
          {bandCounts.map((b) => (
            <button
              key={b.id}
              type="button"
              className={`rounded-lg border px-3 py-3 text-left text-sm ${bandId === b.id ? "border-sky-500 bg-sky-50" : "border-slate-200 bg-white"}`}
              onClick={() => setBandId(b.id)}
            >
              <span className="font-semibold text-slate-800">{b.label}</span>
              <span className="mt-1 block text-2xl font-bold tabular-nums text-slate-900">{b.count}</span>
            </button>
          ))}
        </div>
      </BiWidget>

      <BiWidget
        className="col-span-12 lg:col-span-7"
        accentIndex={3}
        title="Markets in band"
        subtitle={(bandId && bandCounts.find((b) => b.id === bandId)?.label) || "Select a band"}
        bodyClassName="h-auto min-h-[12rem]"
      >
        {selected.length === 0 ? (
          <p className="text-sm text-slate-500">Pick a score band to list markets.</p>
        ) : (
          <ul className="space-y-1 text-sm">
            {selected.map((m) => (
              <li key={m.id}>
                <button type="button" className="font-medium text-sky-800 hover:underline" onClick={() => onSelectMarket(m)}>
                  {marketLabel(m)} — {halfUp1(m.capabilities2026[cap])?.toFixed(1)}
                </button>
              </li>
            ))}
          </ul>
        )}
      </BiWidget>
    </div>
  );
}