import { CAPABILITY_KEYS } from "./capabilities";
import { avg, capabilityGlobalAverages, marketLabel, markets, round1 } from "./data";

export function marketsAboveScore(threshold: number) {
  const above = markets.filter((m) => (m.score2026 ?? 0) >= threshold).length;
  return { above, total: markets.length, pct: round1((above / markets.length) * 100) };
}

export function globalMaturityTrend() {
  const years = [
    { year: "2024", vals: markets.map((m) => m.score2024) },
    { year: "2025", vals: markets.map((m) => m.score2025) },
    { year: "2026", vals: markets.map((m) => m.score2026Exact) },
  ];
  return years.map((y) => ({
    year: y.year,
    overall: round1(avg(y.vals) ?? 0),
  }));
}

export function capabilityTrendLines() {
  const c25 = capabilityGlobalAverages(2025);
  const c26 = capabilityGlobalAverages(2026);
  return [
    { year: "2025", ...Object.fromEntries(CAPABILITY_KEYS.map((k) => [k, c25[k] != null ? round1(c25[k]!) : null])) },
    { year: "2026", ...Object.fromEntries(CAPABILITY_KEYS.map((k) => [k, c26[k] != null ? round1(c26[k]!) : null])) },
  ];
}

export function topMarkets(n: number) {
  return [...markets]
    .sort((a, b) => (b.score2026 ?? 0) - (a.score2026 ?? 0))
    .slice(0, n)
    .map((m) => ({
      name: marketLabel(m),
      score: m.score2026 ?? 0,
      market: m,
    }));
}