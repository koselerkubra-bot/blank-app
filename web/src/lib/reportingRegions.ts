import type { Market } from "./types";

export const REPORTING_REGION_INDIA = "India";

const ORDER = [
  "Europe",
  "AMEA",
  REPORTING_REGION_INDIA,
  "LATAM",
  "Brazil",
  "North America",
  "Australia & Japan",
] as const;

export function isIndiaMarket(m: Market): boolean {
  return m.market === "India" || m.area === "India";
}

/** First-class reporting region for comparisons (India separate from AMEA). */
export function reportingRegionForMarket(m: Market): string {
  if (isIndiaMarket(m)) return REPORTING_REGION_INDIA;
  return m.region;
}

export function reportingRegions(all: Market[]): string[] {
  const present = new Set(all.map(reportingRegionForMarket));
  return ORDER.filter((r) => present.has(r));
}

export function marketsInReportingRegion(reportingRegion: string, all: Market[]): Market[] {
  if (reportingRegion === REPORTING_REGION_INDIA) {
    return all.filter(isIndiaMarket);
  }
  if (reportingRegion === "AMEA") {
    return all.filter((m) => m.region === "AMEA" && !isIndiaMarket(m));
  }
  return all.filter((m) => m.region === reportingRegion);
}

export function areasForReportingRegion(reportingRegion: string, all: Market[]): string[] {
  return [...new Set(marketsInReportingRegion(reportingRegion, all).map((m) => m.area))].sort();
}