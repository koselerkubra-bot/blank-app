import clsx from "clsx";
import type { ReactNode } from "react";
import type { ViewId } from "../lib/types";
import { PageIntro } from "./PageIntro";

const tabs: { id: ViewId; label: string }[] = [
  { id: "global", label: "Overview (Global)" },
  { id: "region", label: "By Region" },
  { id: "explore", label: "Explore Markets" },
];

interface Props {
  view: ViewId;
  onView: (v: ViewId) => void;
  children: ReactNode;
}

export function Layout({ view, onView, children }: Props) {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header
        className="border-b border-white/10 text-white shadow-md"
        style={{ backgroundColor: "#005a38" }}
      >
        <div className="mx-auto flex w-full max-w-[1920px] flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between md:px-8 lg:px-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-100/90">
              INTERNAL USE ONLY — GDM
            </p>
            <p className="text-lg font-semibold tracking-tight sm:text-xl">
              DMMM 2026 Executive Dashboard
            </p>
          </div>
          <nav className="flex flex-wrap gap-1 rounded-lg bg-black/15 p-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onView(t.id)}
                className={clsx(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  view === t.id
                    ? "bg-white text-slate-900 shadow"
                    : "text-emerald-50 hover:bg-white/15",
                )}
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