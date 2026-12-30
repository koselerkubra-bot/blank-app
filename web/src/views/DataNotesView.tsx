import { BiWidget } from "../components/BiWidget";
import { dataIssues, markets, methodNotes, reconciliation } from "../lib/data";

export function DataNotesView() {
  const withNotes = markets.filter((m) => m.decisionDataNote);

  return (
    <div className="grid grid-cols-12 gap-4">
      <BiWidget className="col-span-12" accentIndex={0} title="Method" subtitle="How scores and comparisons are constructed in this dashboard." bodyClassName="h-auto">
        <ul className="list-disc space-y-2 pl-5 text-sm text-slate-700">
          {methodNotes.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </BiWidget>
      <BiWidget className="col-span-12 lg:col-span-6" accentIndex={2} title="Data issues" subtitle="From Data issues sheet." bodyClassName="h-auto max-h-96 overflow-auto">
        <pre className="whitespace-pre-wrap text-xs text-slate-700">{JSON.stringify(dataIssues.slice(0, 20), null, 2)}</pre>
      </BiWidget>
      <BiWidget className="col-span-12 lg:col-span-6" accentIndex={3} title="Reconciliation" subtitle="From Reconciliation sheet." bodyClassName="h-auto max-h-96 overflow-auto">
        <pre className="whitespace-pre-wrap text-xs text-slate-700">{JSON.stringify(reconciliation.slice(0, 20), null, 2)}</pre>
      </BiWidget>
      <BiWidget className="col-span-12" accentIndex={4} title="Decision / data notes (markets)" subtitle="Every CP market note from Markets sheet." bodyClassName="h-auto">
        <ul className="space-y-3 text-sm">
          {withNotes.map((m) => (
            <li key={m.id} className="rounded-lg border border-amber-100 bg-amber-50/50 px-3 py-2">
              <span className="font-semibold text-slate-900">{m.market}</span>
              <p className="mt-1 text-slate-700">{m.decisionDataNote}</p>
            </li>
          ))}
        </ul>
      </BiWidget>
    </div>
  );
}