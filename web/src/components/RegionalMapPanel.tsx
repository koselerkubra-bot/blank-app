import { avg, markets, round1 } from "../lib/data";
import { regionColor } from "../lib/theme";

/** Stylized panel — bubble positions are illustrative, not geographic. */
const LAYOUT: Record<string, { x: number; y: number }> = {
  Europe: { x: 52, y: 28 },
  AMEA: { x: 68, y: 42 },
  LATAM: { x: 28, y: 55 },
  Brazil: { x: 35, y: 62 },
  "North America": { x: 22, y: 32 },
  "Australia & Japan": { x: 82, y: 68 },
};

export function RegionalMapPanel() {
  const data = Object.keys(LAYOUT).map((region) => {
    const slice = markets.filter((m) => m.region === region);
    const score = round1(avg(slice.map((m) => m.score2026Exact)) ?? 0);
    return { region, score, n: slice.length, ...LAYOUT[region] };
  });

  return (
    <svg viewBox="0 0 100 80" className="h-full w-full" role="img" aria-label="Regional scores map">
      <defs>
        <linearGradient id="ocean" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#e0f2fe" />
          <stop offset="100%" stopColor="#eef2f6" />
        </linearGradient>
      </defs>
      <rect width="100" height="80" fill="url(#ocean)" rx="4" />
      {data.map((d) => {
        const r = 4 + (d.score / 4) * 6;
        const c = regionColor(d.region);
        return (
          <g key={d.region}>
            <circle cx={d.x} cy={d.y} r={r} fill={c} fillOpacity={0.35} stroke={c} strokeWidth={0.6} />
            <circle cx={d.x} cy={d.y} r={1.8} fill={c} />
            <text
              x={d.x}
              y={d.y + r + 4}
              textAnchor="middle"
              fontSize="3.2"
              fill="#334155"
              fontWeight="600"
            >
              {d.region.length > 12 ? d.region.slice(0, 10) + "…" : d.region}
            </text>
            <text x={d.x} y={d.y + r + 7.5} textAnchor="middle" fontSize="3" fill="#64748b">
              {d.score.toFixed(1)} · {d.n} mkt
            </text>
          </g>
        );
      })}
    </svg>
  );
}