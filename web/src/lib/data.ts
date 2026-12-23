import raw from "../data/markets.generated.json";
import type { CapabilityKey, Dataset, Market } from "./types";

export const dataset = raw as Dataset;

export const markets: Market[] = dataset.markets;
export const capabilityLabels = dataset.capabilityLabels;

export function marketLabel(m: Market): string {
  return `${m.market} ${m.bu}`;
}

export function regions(): string[] {
  return [...new Set(markets.map((m) => m.region))].sort();
}

export function areasForRegion(region: string): string[] {
  return [...new Set(markets.filter((m) => m.region === region).map((m) => m.area))].sort();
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