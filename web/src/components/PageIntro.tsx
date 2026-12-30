import { marketCount } from "../lib/data";
import { PAGE_INTRO_HELP } from "../lib/dashboardHelp";
import type { ViewId } from "../lib/types";
import { HelpHover } from "./HelpHover";

const COPY: Partial<Record<ViewId, { title: string; body: string }>> = {
  global: {
    title: "Global overview",
    body: `Year-end CP KPIs for ${marketCount} markets; capability comparisons use same-market rules with a separate all-CP 2026 view.`,
  },
  region: {
    title: "Regions & areas",
    body: `Filter by DMMM region and area; capability YoY and budget views recalculate the same-market set for that slice.`,
  },
  movers: {
    title: "Movers & rankings",
    body: "Highest/lowest and top increases/decreases with region filters; decreases show negative change only.",
  },
  explore: {
    title: "Explore markets",
    body: `Search all ${marketCount} CP markets; provisional scores and new-in-2026 badges; rank of 63.`,
  },
  capabilities: {
    title: "Capabilities",
    body: "Global capability averages and score bands for LevelUp targeting.",
  },
  programmes: {
    title: "Groups & programmes",
    body: "Lighthouse trajectory and Entrepreneurs Club markets.",
  },
  globalMetrics: {
    title: "Global Metrics",
    body: "Regional averages from authoritative Global Metrics questionnaire scores.",
  },
  generalQuestions: {
    title: "How markets work",
    body: "MaSE and omnichannel comparisons from Markets columns; GQ tools and channels.",
  },
  questionLevel: {
    title: "Question-level (GDM)",
    body: "Self-ratings, scores used, and comments per questionnaire row.",
  },
  dataNotes: {
    title: "Data notes",
    body: "Methodology, reconciliation, and per-market decision notes.",
  },
};

const DEFAULT_INTRO = {
  title: "DMMM 2026 CP dashboard",
  body: "Crop Protection markets only · published scores from Dashboard Data.",
};

export function PageIntro({ view }: { view: ViewId }) {
  const { title, body } = COPY[view] ?? DEFAULT_INTRO;
  const help = PAGE_INTRO_HELP[view as keyof typeof PAGE_INTRO_HELP];
  return (
    <section className="mb-6 rounded-2xl border border-slate-200/60 bg-white px-5 py-5 shadow-md shadow-slate-200/50 md:px-7 md:py-6 print:shadow-none">
      <HelpHover as="h1" help={help?.title ?? body} className="text-2xl font-semibold tracking-tight text-slate-900 md:text-3xl">
        {title}
      </HelpHover>
      <HelpHover as="p" help={help?.body ?? body} className="mt-2 max-w-4xl text-sm leading-relaxed text-slate-600 md:text-base">
        {body}
      </HelpHover>
    </section>
  );
}