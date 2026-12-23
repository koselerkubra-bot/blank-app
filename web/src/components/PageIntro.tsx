import type { ViewId } from "../lib/types";

const COPY: Record<ViewId, { title: string; body: string }> = {
  global: {
    title: "Global overview",
    body: "This page summarises all 63 markets in the 2026 DMMM results. Use the charts to compare regions, business units, programmes, and capabilities. Hover any bar or point for an auto-generated insight; click a market name in the tables to open its detail drawer.",
  },
  region: {
    title: "Regional deep dive",
    body: "Choose a region and optionally an area to filter the 63-market dataset. Compare capability averages year-on-year, scan market rankings, and use the heatmap to spot outliers within your slice. Insights in tooltips include comparison to the global picture where helpful.",
  },
  explore: {
    title: "Explore markets",
    body: "Search and sort the full market list. Each row is one country plus business unit (CP or Seeds). Click a row to open the detail drawer with capability scores, Global Metrics, paid media share of digital (where reported), MaSE, tools, and programme flags.",
  },
};

export function PageIntro({ view }: { view: ViewId }) {
  const { title, body } = COPY[view];
  return (
    <section className="mb-6 rounded-2xl border border-slate-200/60 bg-white px-5 py-5 shadow-md shadow-slate-200/50 md:px-7 md:py-6">
      <h1 className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">{title}</h1>
      <p className="mt-2 max-w-4xl text-sm leading-relaxed text-slate-600 md:text-base">{body}</p>
    </section>
  );
}