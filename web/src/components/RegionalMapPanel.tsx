import { useState, type MouseEvent } from "react";
import { ComposableMap, Geographies, Geography } from "react-simple-maps";
import {
  MAP_REGION_TO_DMMM_REGION,
  getCountryMeta,
  getFillForIso,
  isoAlpha3FromGeoId,
  legendEntries,
} from "../lib/countryRegionMap";

const GEO_URL = "https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";

const NEUTRAL = "#e8ecf0";
interface Tip {
  countryName: string;
  lines: string[];
  x: number;
  y: number;
}

interface Props {
  onRegionClick?: (dmmmRegion: string) => void;
}

export function RegionalMapPanel({ onRegionClick }: Props) {
  const [tip, setTip] = useState<Tip | null>(null);
  const [hoverIso, setHoverIso] = useState<string | null>(null);
  const legend = legendEntries();

  const moveTip = (e: MouseEvent, countryName: string, iso: string | null) => {
    const rect = (e.currentTarget as SVGPathElement).ownerSVGElement?.getBoundingClientRect();
    const container = (e.currentTarget as SVGPathElement).closest(".relative")?.getBoundingClientRect();
    const meta = getCountryMeta(iso);
    const lines: string[] = [];
    if (meta) {
      lines.push(`DMMM region: ${meta.dmmmRegion}`);
      lines.push(`Reporting area: ${legend.find((l) => l.key === meta.mapRegion)?.label ?? meta.mapRegion}`);
      lines.push(`Market(s): ${meta.marketLabels.join(", ")}`);
      if (meta.countryAvg2026 != null) {
        lines.push(`Country/BU avg 2026: ${meta.countryAvg2026.toFixed(1)}`);
      }
      lines.push(`Regional avg 2026: ${meta.regionalAvg2026.toFixed(1)}`);
    } else {
      lines.push("Not in 2026 DMMM scope");
    }
    setTip({
      countryName,
      lines,
      x: e.clientX - (container?.left ?? rect?.left ?? 0),
      y: e.clientY - (container?.top ?? rect?.top ?? 0),
    });
  };

  return (
    <div className="relative flex h-full min-h-[280px] w-full flex-col">
      <ComposableMap
        projection="geoMercator"
        projectionConfig={{ scale: 120, center: [10, 20] }}
        className="h-full min-h-[240px] w-full"
        style={{ width: "100%", height: "100%" }}
      >
        <Geographies geography={GEO_URL}>
          {({ geographies }) =>
            geographies.map((geo) => {
              const iso = isoAlpha3FromGeoId(geo.id);
              const countryName = (geo.properties as { name?: string }).name ?? "Unknown";
              const baseFill = getFillForIso(iso);
              const inScope = baseFill !== NEUTRAL;
              const isHover = iso != null && iso === hoverIso;

              return (
                <Geography
                  key={geo.rsmKey}
                  geography={geo}
                  fill={isHover && inScope ? darken(baseFill) : baseFill}
                  stroke="#94a3b8"
                  strokeWidth={isHover ? 0.6 : 0.35}
                  style={{ outline: "none", cursor: inScope ? "pointer" : "default" }}
                  onMouseEnter={(e) => {
                    setHoverIso(iso);
                    moveTip(e as unknown as MouseEvent, countryName, iso);
                  }}
                  onMouseMove={(e) => {
                    moveTip(e as unknown as MouseEvent, countryName, iso);
                  }}
                  onMouseLeave={() => {
                    setHoverIso(null);
                    setTip(null);
                  }}
                  onClick={() => {
                    const meta = getCountryMeta(iso);
                    if (meta && onRegionClick) {
                      onRegionClick(MAP_REGION_TO_DMMM_REGION[meta.mapRegion]);
                    }
                  }}
                />
              );
            })
          }
        </Geographies>
      </ComposableMap>

      {tip && (
        <div
          className="pointer-events-none absolute z-10 max-w-[260px] rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs shadow-lg"
          style={{ left: Math.min(tip.x + 12, 280), top: tip.y + 8 }}
        >
          <p className="font-semibold text-slate-900">{tip.countryName}</p>
          {tip.lines.map((line) => (
            <p key={line} className="mt-0.5 text-slate-600">
              {line}
            </p>
          ))}
        </div>
      )}

      <ul className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1.5 border-t border-slate-100 pt-2 text-[10px] text-slate-600 sm:text-xs">
        {legend.map((d) => (
          <li key={d.key} className="flex items-center gap-1.5">
            <span
              className="inline-block h-3 w-5 rounded-sm border border-slate-300/50"
              style={{ backgroundColor: d.color }}
            />
            {d.label} ({d.count} mkts)
          </li>
        ))}
        <li className="flex items-center gap-1.5 text-slate-400">
          <span className="inline-block h-3 w-5 rounded-sm border border-slate-200 bg-[#e8ecf0]" />
          Out of scope
        </li>
      </ul>
    </div>
  );
}

function darken(hex: string, amount = 0.12): string {
  const n = hex.replace("#", "");
  if (n.length !== 6) return hex;
  const r = Math.max(0, parseInt(n.slice(0, 2), 16) * (1 - amount));
  const g = Math.max(0, parseInt(n.slice(2, 4), 16) * (1 - amount));
  const b = Math.max(0, parseInt(n.slice(4, 6), 16) * (1 - amount));
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}