import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { CAPABILITY_KEYS } from "../lib/capabilities";
import {
  avg,
  budgetVisibleForMarket,
  capabilityLabels,
  marketLabel,
  markets,
  reportingRegionForMarket,
  round1,
} from "../lib/data";
import { deltaArrowPrefix, formatSignedDelta } from "../lib/deltaFormat";
import { TrendDelta } from "./TrendDelta";
import { marketInsight } from "../lib/insights";
import { CAPABILITY_COLORS, SYNGENTA_NAVY, YEAR_2025, regionColor } from "../lib/theme";
import type { CapabilityKey, Market } from "../lib/types";
import { MarketFlags } from "./MarketFlags";
import { Card } from "./KpiCards";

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
    name: capabilityLabels[k].replace("Influencer Mkt & Partnership", "Influencer").slice(0, 18),
    y2025: market.capabilities2025[k],
    y2026: market.capabilities2026[k],
    target: market.targets2027[k],
    fullLabel: capabilityLabels[k],
    key: k,
    fill: CAPABILITY_COLORS[k],
  }));

  const globalAvg = round1(avg(markets.map((m) => m.score2026Exact)) ?? 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50 p-0 sm:p-2">
      <div className="flex h-full w-full max-w-[60vw] min-w-[min(100%,520px)] flex-col overflow-hidden bg-white shadow-2xl sm:rounded-l-xl">
        <header
          className="flex shrink-0 items-start justify-between gap-4 px-5 py-4 text-white sm:px-7"
          style={{ background: `linear-gradient(135deg, ${SYNGENTA_NAVY}, #002244)` }}
        >
          <div>
            <p className="text-xs uppercase tracking-wide text-white/80">Market detail</p>
            <h2 className="text-xl font-semibold sm:text-2xl">{marketLabel(market)}</h2>
            <p className="mt-1 text-sm text-white/90">
              <span style={{ color: "#fef08a" }}>{reportingRegionForMarket(market)}</span>
              {market.area ? ` · ${market.area}` : ""} · Global rank (of 63): #{market.globalRank}
            </p>
            <div className="mt-3">
              <MarketFlags market={market} size="md" />
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 rounded-md bg-white/15 px-3 py-1.5 text-sm font-medium hover:bg-white/25"
          >
            Close
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-7">
          <Card className="border-l-4" style={{ borderLeftColor: regionColor(reportingRegionForMarket(market)) }}>
            <h3 className="text-sm font-semibold text-slate-800">Insight summary</h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-700">{marketInsight(market)}</p>
            <p className="mt-2 text-xs text-slate-500">
              Global average overall: {globalAvg.toFixed(1)}. This market: {market.score2026?.toFixed(1) ?? "n/a"}.
              {market.changeVs2025 != null && (
                <>
                  {" "}
                  Year-on-year: <TrendDelta value={market.changeVs2025} className="inline font-semibold" /> vs
                  published 2025.
                </>
              )}
            </p>
          </Card>

          <Card>
            <h3 className="text-base font-semibold text-slate-800">Capabilities</h3>
            <p className="mt-1 text-sm text-slate-600">
              Simple average per capability; 2027 targets are set by the market. Colours match the global capability legend.
            </p>
            <CapChart capData={capData} market={market} />
          </Card>

          <Card>
            <h3 className="text-base font-semibold text-slate-800">Global Metrics</h3>
            <p className="mt-1 text-sm text-slate-600">Authoritative GDM-set scores (0–4). These override country self-entry where applicable.</p>
            <dl className="mt-3 grid gap-2 sm:grid-cols-2">
              {Object.entries(market.globalMetrics).map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3 rounded-lg bg-slate-50 px-3 py-2 text-sm">
                  <dt className="text-slate-600">{GM_LABELS[k] ?? k}</dt>
                  <dd className="font-semibold tabular-nums">{v != null ? v.toFixed(1) : "—"}</dd>
                </div>
              ))}
            </dl>
          </Card>

          <Card>
            <h3 className="text-base font-semibold text-slate-800">
              {budgetVisibleForMarket(market) ? "Paid media & workforce" : "Workforce & planning"}
            </h3>
            <p className="mt-1 text-sm text-slate-600">
              {budgetVisibleForMarket(market)
                ? "Paid media share of digital is 2026 self-report (percentage only). No budget or currency amounts are shown."
                : "Paid media share is hidden for markets where budget is not shown in regional views."}
            </p>
            <dl className="mt-3 grid grid-cols-2 gap-3 text-sm lg:grid-cols-3">
              {budgetVisibleForMarket(market) && (
                <Metric label="Paid media share of digital 2026" value={pct(market.paidMediaShareDigital2026)} />
              )}
              <Metric label="Team time (FTE)" value={market.teamTimeFte?.toFixed(1) ?? "—"} />
              <Metric label="Digital marketing MaSE modules completed" value={String(market.maseModules ?? "—")} />
              <Metric label="Campaign planning" value={market.campaignPlanning ?? "—"} />
            </dl>
          </Card>

          {(market.agencies || market.toolsUsed || market.topGrowerChannels) && (
            <Card>
              <h3 className="text-base font-semibold text-slate-800">Agencies, tools & channels</h3>
              <p className="mt-1 text-sm text-slate-600">From General Questions in the market workbook.</p>
              <dl className="mt-3 space-y-3 text-sm">
                {market.agencies && (
                  <TextRow label="Agencies" value={market.agencies} />
                )}
                {market.toolsUsed && (
                  <TextRow label="Tools used" value={market.toolsUsed} />
                )}
                {market.topGrowerChannels && (
                  <TextRow label="Top grower channels" value={market.topGrowerChannels} />
                )}
              </dl>
            </Card>
          )}

          {market.notes && (
            <Card>
              <h3 className="text-base font-semibold text-slate-800">Notes</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm text-slate-700">{market.notes}</p>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function pct(v: number | null | undefined): string {
  if (v == null) return "—";
  return `${Math.round(v * 100)}%`;
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-100 p-3">
      <dt className="text-xs text-slate-500">{label}</dt>
      <dd className="mt-1 font-semibold text-slate-900">{value}</dd>
    </div>
  );
}

function TextRow({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="font-medium text-slate-700">{label}</dt>
      <dd className="mt-1 text-slate-600">{value}</dd>
    </div>
  );
}

function CapChart({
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
    fill: string;
  }[];
  market: Market;
}) {
  return (
    <div className="mt-4 h-80 md:h-96">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={capData} layout="vertical" margin={{ left: 4, right: 8 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis type="number" domain={[0, 4]} tick={{ fontSize: 11 }} />
          <YAxis type="category" dataKey="name" width={120} tick={{ fontSize: 10 }} />
          <Tooltip
            content={({ active, payload }) => {
              if (!active || !payload?.length) return null;
              const row = payload[0].payload as (typeof capData)[0];
              const gCap = avg(markets.map((m) => m.capabilities2026[row.key as CapabilityKey]));
              const capDelta =
                row.y2025 != null && row.y2026 != null ? row.y2026 - row.y2025 : null;
              return (
                <div className="max-w-xs rounded-lg border border-slate-200 bg-white p-3 text-xs shadow-lg">
                  <p>
                    {market.market} {market.bu}, {row.fullLabel}: 2025 {row.y2025?.toFixed(1) ?? "n/a"}, 2026{" "}
                    {row.y2026?.toFixed(1) ?? "n/a"}
                    {capDelta != null &&
                      ` (${deltaArrowPrefix(capDelta)}${formatSignedDelta(capDelta)} vs 2025)`}
                    , 2027 target {row.target?.toFixed(1) ?? "n/a"}.
                  </p>
                  <p className="mt-1 text-slate-500">Global avg this capability (2026): {gCap != null ? gCap.toFixed(1) : "n/a"}</p>
                </div>
              );
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Bar dataKey="y2025" name="2025" fill={YEAR_2025} radius={[0, 2, 2, 0]} />
          <Bar dataKey="y2026" name="2026" radius={[0, 2, 2, 0]}>
            {capData.map((d) => (
              <Cell key={d.key} fill={d.fill} />
            ))}
          </Bar>
          <Bar dataKey="target" name="2027 target" fill="#c4b5fd" radius={[0, 2, 2, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}