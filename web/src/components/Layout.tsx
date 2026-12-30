import clsx from "clsx";
import type { ReactNode } from "react";
import type { ViewId } from "../lib/types";
import { SYNGENTA_GREEN, SYNGENTA_NAVY } from "../lib/theme";
import { PageIntro } from "./PageIntro";

const tabs: { id: ViewId; label: string }[] = [
  { id: "global", label: "Overview" },
  { id: "region", label: "Regions" },
  { id: "movers", label: "Movers" },
  { id: "explore", label: "Explore" },
  { id: "capabilities", label: "Capabilities" },
  { id: "programmes", label: "Programmes" },
  { id: "globalMetrics", label: "Global Metrics" },
  { id: "generalQuestions", label: "GQ" },
  { id: "questionLevel", label: "Questions" },
  { id: "dataNotes", label: "Data notes" },
];

interface Props {
  view: ViewId;
  onView: (v: ViewId) => void;
  children: ReactNode;
}

export function Layout({ view, onView, children }: Props) {
  return (
    <div className="min-h-screen text-slate-900" style={{ backgroundColor: "#eef2f6" }}>
      <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-center text-xs font-semibold uppercase tracking-wide text-amber-950 md:px-8">
        GDM team only · INTERNAL USE ONLY
      </div>
      <header
        className="border-b border-slate-200 text-white shadow-sm"
        style={{ background: `linear-gradient(135deg, ${SYNGENTA_NAVY} 0%, #002244 100%)` }}
      >
        <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-8 lg:px-10 lg:py-5">
          <div className="flex items-center gap-4">
            <img
              src="/syngenta-logo.jpg"
              alt="Syngenta"
              className="h-10 w-auto rounded-sm bg-white px-2 py-1 object-contain md:h-12"
            />
            <div>
              <h1 className="text-xl font-semibold tracking-tight md:text-2xl">DMMM 2026</h1>
              <p className="text-sm text-slate-200/90">
                Crop Protection (45 markets) · Executive dashboard · Global Digital Marketing
              </p>
            </div>
          </div>
          <nav className="flex max-w-full flex-wrap gap-1 overflow-x-auto rounded-xl bg-white/10 p-1 backdrop-blur-sm ring-1 ring-white/10 print:hidden">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onView(t.id)}
                className={clsx(
                  "rounded-lg px-3 py-2 text-sm font-medium transition-all",
                  view === t.id
                    ? "bg-white text-slate-900 shadow-md"
                    : "text-slate-100 hover:bg-white/15",
                )}
                style={view === t.id ? { boxShadow: `0 0 0 2px ${SYNGENTA_GREEN}40` } : undefined}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1920px] px-4 py-6 md:px-8 md:py-8 lg:px-10">
        <PageIntro view={view} />
        {children}
      </main>
    </div>
  );
}