import raw from "../data/markets.generated.json";
import {
  areasForReportingRegion,
  marketsInReportingRegion,
  reportingRegions as reportingRegionsList,
} from "./reportingRegions";
import type { CapabilityKey, Dataset, Market } from "./types";

export { isIndiaMarket, reportingRegionForMarket } from "./reportingRegions";

export const dataset = raw as unknown as Dataset;

export const GLOBAL_RANK_OF = dataset.globalRankDenominator ?? 63;
export const maturityHistory = dataset.maturityHistory ?? [];
export const maturityHistorySubtitle =
  dataset.maturityHistorySubtitle ??
  "Published overall rating — all markets.";
export const contextAllMarkets2026 = dataset.contextAllMarkets2026 ?? null;
export const questionScores = dataset.questionScores ?? [];
export const questionBank = dataset.questionBank ?? [];
export const globalMetricsRows = dataset.globalMetricsRows ?? [];
export const lighthouseMarkets = dataset.lighthouseMarkets ?? [];
export const dataIssues = dataset.dataIssues ?? [];
export const reconciliation = dataset.reconciliation ?? [];
export const gqTools = dataset.gqTools ?? [];
export const gqGrowerChannels = dataset.gqGrowerChannels ?? [];
export const methodNotes = dataset.methodNotes ?? [];

export const markets: Market[] = dataset.markets;
export const marketCount = markets.length;
export const capabilityLabels = dataset.capabilityLabels;

export function marketLabel(m: Market): string {
  return m.market;
}

/** Geographic DMMM regions (AMEA includes India). */
export function regions(): string[] {
  return reportingRegionsList(markets);
}

export function areasForRegion(region: string): string[] {
  return areasForReportingRegion(region, markets);
}

export function marketsForRegion(region: string): Market[] {
  return marketsInReportingRegion(region, markets);
}

export function geographicRegions(): string[] {
  return regions();
}

export function marketsForGeographicRegion(region: string): Market[] {
  return marketsForRegion(region);
}

export function budgetVisibleForMarket(m: Market): boolean {
  return m.budgetShownInRegionalViews !== false;
}

export function avg(values: (number | null | undefined)[]): number | null {
  const nums = values.filter((v): v is number => v != null && !Number.isNaN(v));
  if (!nums.length) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

export function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

export function globalKpis() {
  const n = markets.length;
  const overallExact = avg(markets.map((m) => m.score2026Exact));
  const sameBoth = markets.filter(
    (m) => m.score2025 != null && m.score2026 != null,
  );
  const sameAvg25 = avg(sameBoth.map((m) => m.score2025!));
  const sameAvg26 = avg(sameBoth.map((m) => m.score2026!));
  const yoy =
    sameAvg25 != null && sameAvg26 != null
      ? round1(sameAvg26 - sameAvg25)
      : null;
  return {
    marketCount: n,
    overall: overallExact != null ? round1(overallExact) : null,
    sameMarketCount: sameBoth.length,
    sameMarketYoy: yoy,
  };
}

export function capabilityGlobalAverages(year: 2025 | 2026) {
  const field = year === 2026 ? "capabilities2026" : "capabilities2025";
  return Object.fromEntries(
    (Object.keys(capabilityLabels) as CapabilityKey[]).map((key) => [
      key,
      avg(markets.map((m) => m[field][key])),
    ]),
  ) as Record<CapabilityKey, number | null>;
}