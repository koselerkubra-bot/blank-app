import clsx from "clsx";
import type { ReactNode } from "react";
import type { ViewId } from "../lib/types";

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
      <header className="border-b border-emerald-900/20 bg-emerald-950 text-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-emerald-300/90">
              INTERNAL USE ONLY — GDM
            </p>
            <h1 className="text-xl font-semibold tracking-tight sm:text-2xl">
              DMMM 2026 Executive Dashboard
            </h1>
          </div>
          <nav className="flex flex-wrap gap-1 rounded-lg bg-emerald-900/50 p-1">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => onView(t.id)}
                className={clsx(
                  "rounded-md px-3 py-2 text-sm font-medium transition-colors",
                  view === t.id
                    ? "bg-white text-emerald-950 shadow"
                    : "text-emerald-100 hover:bg-emerald-800/60",
                )}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-4 py-6">{children}</main>
    </div>
  );
}