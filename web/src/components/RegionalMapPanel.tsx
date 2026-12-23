import { useMemo, useState } from "react";
import { ComposableMap, Geographies, Geography, Marker } from "react-simple-maps";
import { avg, markets, regions, round1 } from "../lib/data";
import { regionColor } from "../lib/theme";

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

/** Regional centre coordinates [longitude, latitude] for DMMM regions */
const REGION_COORDS: Record<string, [number, number]> = {
  Europe: [10, 50],
  AMEA: [55, 25],
  LATAM: [-65, -15],
  Brazil: [-52, -10],
  "North America": [-95, 40],
  "Australia & Japan": [135, -25],
};

function bubbleRadius(marketCount: number): number {
  return Math.min(18, 6 + Math.sqrt(marketCount) * 2.8);
}

interface Tip {
  region: string;
  score: number;
  count: number;
  x: number;
  y: number;
}

interface Props {
  onRegionClick?: (region: string) => void;
}

export function RegionalMapPanel({ onRegionClick }: Props) {
  const [tip, setTip] = useState<Tip | null>(null);

  const regionData = useMemo(
    () =>
      regions()
        .filter((r) => REGION_COORDS[r])
        .map((region) => {
          const slice = markets.filter((m) => m.region === region);
          return {
            region,
            coordinates: REGION_COORDS[region]!,
            score: round1(avg(slice.map((m) => m.score2026Exact)) ?? 0),
            count: slice.length,
            color: regionColor(region),
            r: bubbleRadius(slice.length),
          };
        }),
    [],
  );

  return (
    <div className="relative flex h-full min-h-[280px] w-full flex-col">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ scale: 120, center: [20, 15] }}
        className="h-full w-full"
        style={{ width: "100%", height: "100%" }}
      >
        <Geographies geography={GEO_URL}>
          {({ geographies }) =>
            geographies.map((geo) => (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                fill="#e2e8f0"
                stroke="#94a3b8"
                strokeWidth={0.35}
                style={{ outline: "none" }}
              />
            ))
          }
        </Geographies>
        {regionData.map((d) => (
          <Marker key={d.region} coordinates={d.coordinates}>
            <g
              className="cursor-pointer"
              onMouseEnter={(e) => {
                const rect = (e.currentTarget.ownerSVGElement as SVGSVGElement)?.getBoundingClientRect();
                const cx = e.clientX - (rect?.left ?? 0);
                const cy = e.clientY - (rect?.top ?? 0);
                setTip({
                  region: d.region,
                  score: d.score,
                  count: d.count,
                  x: cx,
                  y: cy,
                });
              }}
              onMouseMove={(e) => {
                const rect = (e.currentTarget.ownerSVGElement as SVGSVGElement)?.getBoundingClientRect();
                setTip((t) =>
                  t
                    ? {
                        ...t,
                        x: e.clientX - (rect?.left ?? 0),
                        y: e.clientY - (rect?.top ?? 0),
                      }
                    : null,
                );
              }}
              onMouseLeave={() => setTip(null)}
              onClick={() => onRegionClick?.(d.region)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") onRegionClick?.(d.region);
              }}
            >
              <circle r={d.r + 2} fill={d.color} fillOpacity={0.2} stroke="none" />
              <circle
                r={d.r}
                fill={d.color}
                fillOpacity={0.75}
                stroke="#fff"
                strokeWidth={1.2}
              />
            </g>
          </Marker>
        ))}
      </ComposableMap>

      {tip && (
        <div
          className="pointer-events-none absolute z-10 max-w-[220px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg"
          style={{ left: tip.x + 12, top: tip.y + 8 }}
        >
          <p className="font-semibold text-slate-900">{tip.region}</p>
          <p className="mt-0.5 text-slate-600">
            Avg 2026 overall: <strong>{tip.score.toFixed(1)}</strong>
          </p>
          <p className="text-slate-500">{tip.count} markets in scope</p>
          {onRegionClick && <p className="mt-1 text-[10px] text-slate-400">Click to open By Region</p>}
        </div>
      )}

      <ul className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 border-t border-slate-100 pt-2 text-[10px] text-slate-600 sm:text-xs">
        {regionData.map((d) => (
          <li key={d.region} className="flex items-center gap-1.5">
            <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ backgroundColor: d.color }} />
            {d.region} ({d.count})
          </li>
        ))}
      </ul>
    </div>
  );
}