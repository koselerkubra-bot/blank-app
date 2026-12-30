import type { CapabilityKey, Market } from "./types";

/** Half-up round to one decimal (matches Excel / spec). */
export function halfUp1(n: number | null | undefined): number | null {
  if (n == null || Number.isNaN(n)) return null;
  return Math.round(n * 10 + Number.EPSILON) / 10;
}

/** Mean of exact numeric values (unrounded). */
export function meanExact(values: (number | null | undefined)[]): number | null {
  const nums = values.filter((v): v is number => v != null && !Number.isNaN(v));
  if (!nums.length) return null;
  return nums.reduce((a, b) => a + b, 0) / nums.length;
}

/** Published rounded market score for year (2025 published, 2026 from exact then half-up). */
export function roundedOverall2025(m: Market): number | null {
  return halfUp1(m.score2025);
}

export function roundedOverall2026(m: Market): number | null {
  return halfUp1(m.score2026Exact);
}

export function roundedCapability(m: Market, year: 2025 | 2026, key: CapabilityKey): number | null {
  const caps = year === 2026 ? m.capabilities2026 : m.capabilities2025;
  return halfUp1(caps[key]);
}

/** CP markets with published 2025 overall (same-market YoY set). */
export function sameMarketYoYSet(all: Market[]): Market[] {
  return all.filter((m) => m.score2025 != null);
}

export function allCpMarkets2026(all: Market[]): Market[] {
  return all.filter((m) => m.score2026Exact != null);
}

/** Group average: mean exact field values, then half-up once. */
export function groupMeanHalfUp(values: (number | null | undefined)[]): number | null {
  return halfUp1(meanExact(values));
}

/** Same-market group YoY on overall: half-up(mean exact 2026) − half-up(mean exact 2025). */
export function sameMarketOverallYoY(slice: Market[]): number | null {
  const pair = slice.filter((m) => m.score2025 != null && m.score2026Exact != null);
  const a25 = groupMeanHalfUp(pair.map((m) => m.score2025));
  const a26 = groupMeanHalfUp(pair.map((m) => m.score2026Exact));
  if (a25 == null || a26 == null) return null;
  return halfUp1(a26 - a25);
}

export function capabilityMeanHalfUp(slice: Market[], year: 2025 | 2026, key: CapabilityKey): number | null {
  const field = year === 2026 ? "capabilities2026" : "capabilities2025";
  return groupMeanHalfUp(slice.map((m) => m[field][key]));
}

export function changeCountVs2025(slice: Market[]): { improved: number; down: number; flat: number } {
  let improved = 0;
  let down = 0;
  let flat = 0;
  for (const m of slice) {
    if (m.score2025 == null || m.score2026 == null) continue;
    const d = halfUp1(m.score2026)! - halfUp1(m.score2025)!;
    if (d > 0) improved++;
    else if (d < 0) down++;
    else flat++;
  }
  return { improved, down, flat };
}

export function marketChangeRounded(m: Market): number | "new" | null {
  if (m.newIn2026 || m.score2025 == null) return "new";
  if (m.score2026 == null) return null;
  return halfUp1(m.score2026 - m.score2025);
}

export function compareLabel(sameN: number, allN: number): string {
  if (sameN === allN) return `All ${allN} CP markets`;
  return `Same ${sameN} CP markets (with published 2025) vs all ${allN} CP markets, 2026`;
}