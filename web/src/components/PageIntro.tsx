import { marketCount } from "../lib/data";
import { PAGE_INTRO_HELP } from "../lib/dashboardHelp";
import type { ViewId } from "../lib/types";
import { HelpHover } from "./HelpHover";

const COPY: Record<ViewId, { title: string; body: string }> = {
  global: {
    title: "Global overview",
    body: `This page summarises all ${marketCount} CP markets in the 2026 DMMM results. Use the charts to compare regions, programmes, and capabilities. Hover any bar or point for an auto-generated insight; click a market name in the tables to open its detail drawer.`,
  },
  region: {
    title: "Regional deep dive",
    body: `Choose a region and optionally an area to filter the ${marketCount}-market CP dataset. Compare capability averages year-on-year, scan market rankings, and use the heatmap to spot outliers within your slice.`,
  },
  explore: {
    title: "Explore markets",
    body: `Search and sort the full CP market list (${marketCount} countries). Click a row to open the detail drawer with capability scores, Global Metrics, paid media share of digital (where reported), MaSE, tools, and programme flags.`,
  },
};

export function PageIntro({ view }: { view: ViewId }) {
  const { title, body } = COPY[view];
  const help = PAGE_INTRO_HELP[view];
  return (
    <section className="mb-6 rounded-2xl border border-slate-200/60 bg-white px-5 py-5 shadow-md shadow-slate-200/50 md:px-7 md:py-6">
      <HelpHover as="h1" help={help.title} className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
        {title}
      </HelpHover>
      <HelpHover as="p" help={help.body} className="mt-2 max-w-4xl text-sm leading-relaxed text-slate-600 md:text-base">
        {body}
      </HelpHover>
    </section>
  );
}