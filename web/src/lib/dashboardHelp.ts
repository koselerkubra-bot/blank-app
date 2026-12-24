/** Extended meaning shown on hover over titles and subtitles (English, matches UI). */

export const PAGE_INTRO_HELP: Record<
  "global" | "region" | "explore",
  { title: string; body: string }
> = {
  global: {
    title:
      "Executive snapshot of all CP markets in the 2026 DMMM consolidated file: scores, regions, programmes, and nine capabilities.",
    body:
      "Use charts for comparisons; tooltips on charts add context. Click market names in tables to open the side drawer with full market detail.",
  },
  region: {
    title:
      "Drill-down for one geographic or reporting region and optional area (e.g. West Europe, ASIA).",
    body:
      "All widgets respect the region/area filters. Compare 2025 vs 2026 capability averages, ranks, and a market × capability heatmap for your slice.",
  },
  explore: {
    title:
      "Searchable table of every CP market in scope with rank, score, change vs 2025, and programme flags.",
    body:
      "Filter by text or region. Programme icons are official GDM flagship assets. Row click opens the same detail drawer as elsewhere.",
  },
};

export const KPI_HELP: Record<
  string,
  { label: string; delta?: string }
> = {
  "Markets assessed": {
    label: "Count of country CP rows with In 2026 results = Yes in the consolidated workbook (Seeds excluded).",
    delta: "Fixed 2026 reporting cohort for this dashboard.",
  },
  "Global overall": {
    label: "Simple average of exact 2026 overall scores (0–4 scale) across all CP markets in scope.",
    delta: "Unweighted mean; each market counts once.",
  },
  "Same-market YoY": {
    label:
      "Average change in overall score (2026 minus published 2025) only where both years exist for the same market row.",
    delta: "Markets with both years in the file.",
  },
  "Improved vs 2025": {
    label: "Number of same-market rows where rounded 2026 overall is higher than published 2025.",
    delta: "Count of improvers, not percentage.",
  },
  "Top region": {
    label:
      "Geographic DMMM region (Europe, AMEA, LATAM, etc.) with the highest simple average 2026 overall among its CP markets. India stays inside AMEA for this KPI.",
    delta: "Regional average score for that geography.",
  },
  "Weakest capability": {
    label:
      "Lowest global simple average among the nine DMMM capabilities in 2026; highlights where the network is thinnest on average.",
    delta: "Name of the capability at the bottom of the global average ranking.",
  },
};

export const WIDGET_HELP: Record<string, { title: string; subtitle: string }> = {
  "maturity-goal": {
    title: "Primary maturity target: share of CP markets at or above 2.0 overall on the 0–4 scale.",
    subtitle:
      "Uses published rounded 2026 overall per market. Donut shows count ≥ 2.0 vs below; percentage is of all CP markets in the dashboard.",
  },
  "global-trend": {
    title: "How average overall maturity moves year-on-year across the CP universe.",
    subtitle:
      "Each point is the simple mean of overall scores for markets that have data that year; 2026 uses exact averages where available in the source file.",
  },
  "dms-split": {
    title: "How many CP markets completed the DMS programme vs not, and average 2026 score split.",
    subtitle:
      "DMS completed is the programme flag from the consolidated data. Compares average 2026 overall for DMS=yes vs DMS=no markets.",
  },
  "cap-spotlight": {
    title: "Executive view of three capabilities on the global trend lines.",
    subtitle:
      "DM Strategy, SEO/AIO, and Influencer global simple averages in 2025 vs 2026 — useful for spotlighting movement on strategic levers.",
  },
  "cap-radar": {
    title: "Shape of the nine-capability profile for the whole CP portfolio.",
    subtitle:
      "Radar compares 2025 vs 2026 global simple averages per capability (0–4). Further from centre = stronger on that axis.",
  },
  "regional-map": {
    title: "World map coloured by DMMM reporting region for CP markets in 2026 scope.",
    subtitle:
      "Country fill follows reporting rules (India separate from AMEA on the map legend). Out-of-scope countries are grey. Click an in-scope country to jump to By Region.",
  },
  "top-markets": {
    title: "Highest-ranked CP markets by 2026 overall (global rank #1 = best in this CP set).",
    subtitle:
      "Horizontal bars show rounded 2026 overall. Rank is recomputed among CP-only rows after Seeds are excluded from this dashboard.",
  },
  "cap-ranking": {
    title: "Which capabilities lead or lag on average across all CP markets in 2026.",
    subtitle:
      "Sorted global simple average per capability; bar length = average 2026 score on that capability (0–4).",
  },
  "regional-comparison": {
    title: "Compare regional slices on 2026 overall average (CP only).",
    subtitle:
      "India is a separate bar from AMEA (per GDM handover). AMEA bar excludes India. Each bar is a simple average of CP markets in that reporting bucket.",
  },
  "paid-media-share": {
    title: "Self-reported paid media as a share of digital spend by region (%).",
    subtitle:
      "2026 market self-entry where provided. No budget, currency, or A&P totals — percentage only.",
  },
  "top-improvers": {
    title: "Markets with the largest positive same-market change vs published 2025.",
    subtitle:
      "Change = rounded 2026 overall minus 2025 overall for the same CP row. Green ↑ means improvement on the score scale.",
  },
  "programme-compare": {
    title: "Do DMS and LevelUp flags correlate with higher 2026 overall on average?",
    subtitle:
      "Compares average 2026 overall for markets with the programme flag on vs off. Official programme icons shown in each card.",
  },
  "region-area-filter": {
    title: "Control which markets feed every chart on this page.",
    subtitle:
      "Region uses geographic/reporting rules (India available as its own region where applicable). Area narrows within region (e.g. West, ASIA).",
  },
  "slice-cap-bars": {
    title: "Year-on-year capability movement for the filtered slice.",
    subtitle:
      "For each of the nine capabilities, simple average in the selected region/area for 2025 vs 2026.",
  },
  "slice-radar": {
    title: "Capability profile of the selected slice vs last year.",
    subtitle: "2025 and 2026 simple averages per capability for markets matching region/area filters.",
  },
  "rank-vs-score": {
    title: "Relationship between global rank and 2026 overall within the slice.",
    subtitle:
      "X = global rank (1 is best among CP markets). Y = 2026 overall. Click a point to open market detail.",
  },
  "slice-ranking": {
    title: "Markets in the slice ordered by 2026 overall score.",
    subtitle: "Highest scores at the top of the bar chart; colour follows reporting region.",
  },
  "slice-heatmap": {
    title: "Full capability grid for every market in the slice.",
    subtitle:
      "Cell colour intensity reflects 2026 capability score; hover cells for market-level insight. Click market name for detail.",
  },
  "explore-table": {
    title: "Master list of CP markets with key headline metrics.",
    subtitle:
      "Sorts by global rank by default. Programme column uses GDM flagship logos. Change column uses green ↑ / red ↓ for YoY movement.",
  },
  "explore-search": {
    title: "Narrow the CP market list before opening the full table.",
    subtitle:
      "Search matches country, region, or area text. Region filter uses reporting regions (India separate from AMEA). Rank #1 is the highest 2026 overall among CP markets.",
  },
};