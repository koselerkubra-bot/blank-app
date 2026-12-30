import {
  GLOBAL_RANK_OF,
  avg,
  capabilityLabels,
  marketCount,
  marketLabel,
  markets,
  marketsForRegion,
  round1,
} from "./data";
import { deltaArrowPrefix, formatSignedDelta } from "./deltaFormat";
import type { CapabilityKey, Market } from "./types";
import { CAPABILITY_KEYS } from "./capabilities";

function fmt(n: number | null | undefined, digits = 1): string {
  if (n == null || Number.isNaN(n)) return "n/a";
  return n.toFixed(digits);
}

function flagsText(m: Market): string {
  const parts: string[] = [];
  if (m.lighthouse) parts.push("Lighthouse market");
  if (m.entrepreneursClub) parts.push("DM Entrepreneurs Club");
  if (m.dms) parts.push("DMS completed");
  if (m.levelUp) parts.push("LevelUp");
  return parts.length ? parts.join("; ") + "." : "";
}

function strongestWeakest(m: Market, year: 2025 | 2026) {
  const caps = year === 2026 ? m.capabilities2026 : m.capabilities2025;
  const scored = CAPABILITY_KEYS.map((k) => ({
    k,
    v: caps[k],
    label: capabilityLabels[k],
  })).filter((x) => x.v != null) as { k: CapabilityKey; v: number; label: string }[];
  if (!scored.length) return { strong: null, weak: null };
  scored.sort((a, b) => b.v - a.v);
  return { strong: scored[0], weak: scored[scored.length - 1] };
}

export function marketInsight(m: Market): string {
  const label = marketLabel(m);
  const score = m.score2026;
  const rank = m.globalRank;
  let line = `${label}: ${fmt(score)} overall, global rank (of ${GLOBAL_RANK_OF}) #${rank}`;
  if (m.changeVs2025 != null) {
    line += `; ${deltaArrowPrefix(m.changeVs2025)}${formatSignedDelta(m.changeVs2025)} vs 2025`;
  }
  const { strong, weak } = strongestWeakest(m, 2026);
  if (strong && weak) {
    line += `; strongest ${strong.label} (${fmt(strong.v)}), weakest ${weak.label} (${fmt(weak.v)})`;
  }
  const flags = flagsText(m);
  if (flags) line += `; ${flags}`;
  return line + ".";
}

function globalOverall2026(): number {
  return round1(avg(markets.map((m) => m.score2026Exact)) ?? 0);
}

export function regionBarInsight(region: string, avgScore: number | null): string {
  const count = marketsForRegion(region).length;
  const globalAvg = globalOverall2026();
  let t = `${region}: ${count} markets, average ${fmt(avgScore)} in 2026`;
  if (avgScore != null) {
    const delta = avgScore - globalAvg;
    t += ` (${deltaArrowPrefix(delta)}${formatSignedDelta(delta)} vs global ${fmt(globalAvg)})`;
  }
  return t + `\nGlobal average across ${marketCount} CP markets: ${fmt(globalAvg)}.`;
}

export function capabilityBarInsight(
  cap: CapabilityKey,
  y2025: number | null,
  y2026: number | null,
): string {
  const label = capabilityLabels[cap];
  let t = `${label}: global average ${fmt(y2026)} in 2026`;
  if (y2025 != null && y2026 != null) {
    const d = y2026 - y2025;
    t += ` (${fmt(y2025)} in 2025, ${deltaArrowPrefix(d)}${formatSignedDelta(d)} YoY)`;
  }
  return t + ".";
}

export function bandInsight(band: string, count: number): string {
  return `${count} market${count === 1 ? "" : "s"} with 2026 overall score in band ${band}.`;
}

export function programmeInsight(
  programme: string,
  withAvg: number | null,
  withoutAvg: number | null,
  withN: number,
  withoutN: number,
): string {
  return `${programme}: ${withN} markets average ${fmt(withAvg)} vs ${withoutN} non-participants at ${fmt(withoutAvg)}.`;
}

export function heatmapCellInsight(
  m: Market,
  cap: CapabilityKey,
  score: number | null,
): string {
  return `${marketLabel(m)}, ${capabilityLabels[cap]}: ${fmt(score)} in 2026. ${flagsText(m)}`.trim();
}