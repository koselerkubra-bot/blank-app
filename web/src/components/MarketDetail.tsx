import { CAPABILITY_KEYS } from "../lib/capabilities";
import { capabilityLabels, marketLabel } from "../lib/data";
import { marketInsight } from "../lib/insights";
import type { Market } from "../lib/types";
import { MarketFlags } from "./MarketFlags";
import { Card } from "./KpiCards";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

interface Props {
  market: Market;
  onClose: () => void;
}

const GM_LABELS: Record<string, string> = {
  dmsCompletion: "DMS completion (Global Metrics)",
  canvaUsage: "Canva usage",
  trinityUsage: "Trinity usage",
  emplifiUsage: "Emplifi usage",
  technicalUxHealth: "Technical UX health",
  seoHealth: "SEO health",
  schemaValidity: "Schema validity",
  marketingCloud: "Marketing Cloud capabilities",
  listHealth: "List health & deliverability",
};

export function MarketDetail({ market, onClose }: Props) {
  const capData = CAPABILITY_KEYS.map((k) => ({
    name: capabilityLabels[k].replace("Influencer Mkt & Partnership", "Influencer"),
    y2025: market.capabilities2025[k],
    y2026: market.capabilities2026[k],
    target: market.targets2027[k],
    fullLabel: capabilityLabels[k],
    key: k,
  }));

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/40 p-2 sm:p-4">
      <ProjectDrawer market={market} onClose={onClose} capData={capData} />
    </div>
  );
}

function ProjectDrawer({
  market,
  onClose,
  capData,
}: {
  market: Market;
  onClose: () => void;
  capData: {
    name: string;
    y2025: number | null;
    y2026: number | null;
    target: number | null;
    fullLabel: string;
    key: string;
  }[];
}) {
  const insight = marketInsight(market);
  const share26 =
    market.digitalShareAp2026 != null
      ? `${(market.digitalShareAp2026 * 100).toFixed(0)}%`
      : "—";
  const paidShare =
    market.paidMediaShareDigital2026 != null
      ? `${(market.paidMediaShareDigital2026 * 100).toFixed(0)}%`
      : "—";

  return (
    <div className="flex h-full w-full max-w-xl flex-col overflow-hidden rounded-xl bg-white shadow-xl">
      <div className="flex items-start justify-between border-b border-slate-200 bg-emerald-950 px-4 py-3 text-white">
        <div>
          <h2 className="text-lg font-semibold">{marketLabel(market)}</h2>
          <p className="text-sm text-emerald-200">
            {market.region} · {market.area}
          </p>
          <div className="mt-2">
            <MarketFlags market={market} />
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-md bg-white/10 px-2 py-1 text-sm hover:bg-white/20"
        >
          Close
        </button>
      </div>
      <div className="flex-1 space-y-4 overflow-y-auto p-4">
        <Card className="border-emerald-200 bg-emerald-50/50">
          <p className="text-sm leading-relaxed text-slate-800">{insight}</p>
          {market.changeVs2025 != null && (
            <p className="mt-2 text-xs text-slate-600">
              Year-on-year narrative: overall moved{" "}
              {market.changeVs2025 >= 0 ? "up" : "down"} by{" "}
              {Math.abs(market.changeVs2025).toFixed(1)} points versus the published 2025 score.
            </p>
          )}
        </Card>

        <Card>
          <h3 className="mb-2 text-sm font-semibold text-slate-700">Capabilities (2025 / 2026 / 2027 target)</h3>
          <CapabilitiesChart capData={capData} market={market} />
        </Card>

        <Card>
          <h3 className="mb-2 text-sm font-semibold text-slate-700">Global Metrics</h3>
          <ul className="space-y-1 text-sm">
            {Object.entries(market.globalMetrics).map(([k, v]) => (
              <li key={k} className="flex justify-between gap-2 border-b border-slate-100 py-1">
                <span className="text-slate-600">{GM_LABELS[k] ?? k}</span>
                <span className="font-medium">{v != null ? v.toFixed(1) : "—"}</span>
              </li>
            ))}
          </ul>
        </Card>

        <Card>
          <h3 className="mb-2 text-sm font-semibold text-slate-700">Digital share & programmes</h3>
          <dl className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <dt className="text-slate-500">Digital share of A&P 2025</dt>
              <dd className="font-medium">
                {market.digitalShareAp2025 != null
                  ? `${(market.digitalShareAp2025 * 100).toFixed(0)}%`
                  : "—"}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Digital share of A&P 2026</dt>
              <dd className="font-medium">{share26}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Paid media share of digital 2026</dt>
              <dd className="font-medium">{paidShare}</dd>
            </div>
            <div>
              <dt className="text-slate-500">Digital marketing MaSE modules completed</dt>
              <dd className="font-medium">{market.maseModules ?? "—"}</dd>
            </div>
          </dl>
        </Card>

        {market.notes && (
          <Card>
            <h3 className="mb-2 text-sm font-semibold text-slate-700">Notes</h3>
            <p className="text-sm text-slate-700 whitespace-pre-wrap">{market.notes}</p>
          </Card>
        )}
      </div>
    </div>
  );
}

function CapabilitiesChart({
  capData,
  market,
}: {
  capData: {
    name: string;
    y2025: number | null;
    y2026: number | null;
    target: number | null;
    fullLabel: string;
    key: string;
  }[];
  market: Market;
}) {
  return (
    <div className="h-72">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={capData} layout="vertical" margin={{ left: 8, right: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis type="number" domain={[0, 4]} tick={{ fontSize: 11 }} />
          <YAxis type="category" dataKey="name" width={88} tick={{ fontSize: 10 }} />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const row = payload[0].payload as (typeof capData)[0];
              const text = `${market.market} ${market.bu}, ${row.fullLabel}: 2025 ${row.y2025?.toFixed(1) ?? "n/a"}, 2026 ${row.y2026?.toFixed(1) ?? "n/a"}, 2027 target ${row.target?.toFixed(1) ?? "n/a"}.`;
              return (
                <div className="max-w-xs rounded-lg border border-slate-200 bg-white p-2 text-xs shadow-lg">
                  {text}
                </div>
              );
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="y2025" name="2025" fill="#94a3b8" radius={[0, 2, 2, 0]} />
          <Bar dataKey="y2026" name="2026" fill="#047857" radius={[0, 2, 2, 0]} />
          <Bar dataKey="target" name="2027 target" fill="#6ee7b7" radius={[0, 2, 2, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}