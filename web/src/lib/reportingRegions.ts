import type { Market } from "./types";

const ORDER = [
  "Europe",
  "AMEA",
  "LATAM",
  "Brazil",
  "North America",
  "Australia & Japan",
] as const;

export function isIndiaMarket(m: Market): boolean {
  return m.market === "India" || m.area === "India";
}

/** DMMM geographic region (India is part of AMEA). */
export function reportingRegionForMarket(m: Market): string {
  return m.region;
}

export function reportingRegions(all: Market[]): string[] {
  const present = new Set(all.map((m) => m.region));
  return ORDER.filter((r) => present.has(r));
}

export function marketsInReportingRegion(reportingRegion: string, all: Market[]): Market[] {
  return all.filter((m) => m.region === reportingRegion);
}

export function areasForReportingRegion(reportingRegion: string, all: Market[]): string[] {
  return [...new Set(marketsInReportingRegion(reportingRegion, all).map((m) => m.area))].sort();
}