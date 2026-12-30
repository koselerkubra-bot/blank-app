import { BiWidget } from "../components/BiWidget";
import { markets, gqTools, gqGrowerChannels } from "../lib/data";
import { groupMeanHalfUp } from "../lib/stats";

export function GeneralQuestionsView() {
  const maseYes = markets.filter((m) => m.allMaSEModules);
  const maseNo = markets.filter((m) => !m.allMaSEModules);
  const omni = markets.filter((m) => (m.campaignPlanning ?? "").toLowerCase() === "omnichannel");
  const other = markets.filter((m) => m.campaignPlanning && (m.campaignPlanning).toLowerCase() !== "omnichannel");

  return (
    <div className="grid grid-cols-12 gap-4">
      <BiWidget className="col-span-12 md:col-span-6" accentIndex={0} title="MaSE — all modules completed" subtitle="Markets column All digital marketing MaSE modules = Yes vs others (average 2026 overall)." bodyClassName="h-auto">
        <Tile n={maseYes.length} avg={groupMeanHalfUp(maseYes.map((m) => m.score2026Exact))} label="All modules Yes" />
        <Tile n={maseNo.length} avg={groupMeanHalfUp(maseNo.map((m) => m.score2026Exact))} label="Not all modules" />
        <p className="mt-2 text-xs text-slate-500">Correlation is descriptive only; not causal.</p>
      </BiWidget>
      <BiWidget className="col-span-12 md:col-span-6" accentIndex={2} title="Omnichannel campaign planning" subtitle="Campaign planning = Omnichannel (Markets sheet) vs other answers; blank = not omnichannel." bodyClassName="h-auto">
        <Tile n={omni.length} avg={groupMeanHalfUp(omni.map((m) => m.score2026Exact))} label="Omnichannel" />
        <Tile n={other.length} avg={groupMeanHalfUp(other.map((m) => m.score2026Exact))} label="Other answered" />
      </BiWidget>
      <BiWidget className="col-span-12" accentIndex={4} title="Tools & grower channels (GQ)" subtitle="Top entries from GQ Tools and GQ Grower Channels sheets." bodyClassName="h-auto">
        <p className="text-xs text-slate-500">Tools rows: {gqTools.length} · Grower channel rows: {gqGrowerChannels.length}</p>
      </BiWidget>
    </div>
  );
}

function Tile({ n, avg, label }: { n: number; avg: number | null; label: string }) {
  return (
    <div className="mt-2 rounded-lg bg-slate-50 px-3 py-2 text-sm">
      <span className="font-medium">{label}</span>
      <span className="float-right tabular-nums">{avg?.toFixed(1) ?? "—"}</span>
      <span className="block text-xs text-slate-500">{n} markets</span>
    </div>
  );
}