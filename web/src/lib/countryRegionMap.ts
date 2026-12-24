import iso31661 from "iso-3166-1";
import { avg, marketLabel, markets, marketsForRegion, round1 } from "./data";
import { REPORTING_REGION_INDIA } from "./reportingRegions";
import { REGION_COLORS } from "./theme";
import type { Market } from "./types";

/** Choropleth buckets (legend); subset of DMMM reporting structure */
export type MapRegionKey =
  | "europe"
  | "amea"
  | "india"
  | "russia_kz"
  | "latam"
  | "brazil"
  | "north_america"
  | "aus_japan";

export const MAP_REGION_LABELS: Record<MapRegionKey, string> = {
  europe: "Europe",
  amea: "AMEA",
  india: "India",
  russia_kz: "Russia & Kazakhstan",
  latam: "LATAM",
  brazil: "Brazil",
  north_america: "North America",
  aus_japan: "Australia & Japan",
};

export const MAP_REGION_COLORS: Record<MapRegionKey, string> = {
  europe: REGION_COLORS.Europe,
  amea: REGION_COLORS.AMEA,
  india: REGION_COLORS.India,
  russia_kz: "#f97316",
  latam: REGION_COLORS.LATAM,
  brazil: REGION_COLORS.Brazil,
  north_america: REGION_COLORS["North America"],
  aus_japan: REGION_COLORS["Australia & Japan"],
};

/** DMMM region tab for drill-down */
export const MAP_REGION_TO_DMMM_REGION: Record<MapRegionKey, string> = {
  europe: "Europe",
  amea: "AMEA",
  india: "India",
  russia_kz: "AMEA",
  latam: "LATAM",
  brazil: "Brazil",
  north_america: "North America",
  aus_japan: "Australia & Japan",
};

/** Syngenta market name → ISO 3166-1 alpha-3 (one or more territories per market row) */
export const MARKET_TO_ISO_A3: Record<string, string[]> = {
  Belgium: ["BEL"],
  Bulgaria: ["BGR"],
  "Czech Rep.": ["CZE"],
  France: ["FRA"],
  Germany: ["DEU"],
  Greece: ["GRC"],
  Hungary: ["HUN"],
  Iberia: ["ESP", "PRT"],
  Italy: ["ITA"],
  Lithuania: ["LTU"],
  Moldova: ["MDA"],
  Netherlands: ["NLD"],
  Poland: ["POL"],
  Romania: ["ROU"],
  Serbia: ["SRB"],
  Slovakia: ["SVK"],
  Spain: ["ESP"],
  Switzerland: ["CHE"],
  UK: ["GBR"],
  Ukraine: ["UKR"],
  Bangladesh: ["BGD"],
  Egypt: ["EGY"],
  India: ["IND"],
  Indonesia: ["IDN"],
  Iran: ["IRN"],
  Kazakhstan: ["KAZ"],
  Kenya: ["KEN"],
  Malaysia: ["MYS"],
  Morocco: ["MAR"],
  Pakistan: ["PAK"],
  Philippines: ["PHL"],
  Russia: ["RUS"],
  "South Africa": ["ZAF"],
  "South Korea": ["KOR"],
  Thailand: ["THA"],
  Turkey: ["TUR"],
  Vietnam: ["VNM"],
  Zambia: ["ZMB"],
  Australia: ["AUS"],
  Japan: ["JPN"],
  Brazil: ["BRA"],
  Argentina: ["ARG"],
  Chile: ["CHL"],
  Colombia: ["COL"],
  Mexico: ["MEX"],
  Paraguay: ["PRY"],
  Canada: ["CAN"],
  US: ["USA"],
  "Central America & Caribbean": [
    "GTM",
    "HND",
    "SLV",
    "NIC",
    "CRI",
    "PAN",
    "BLZ",
    "DOM",
    "JAM",
    "HTI",
    "TTO",
    "BHS",
    "BRB",
    "CUB",
    "PRI",
    "GUY",
    "SUR",
  ],
};

function mapRegionKeyForMarket(m: Market): MapRegionKey {
  switch (m.region) {
    case "Europe":
      return "europe";
    case "Brazil":
      return "brazil";
    case "LATAM":
      return "latam";
    case "North America":
      return "north_america";
    case "Australia & Japan":
      return "aus_japan";
    case "AMEA":
      if (m.market === "India") return "india";
      if (
        m.area === "Russia & Kazakhstan" ||
        m.market === "Russia" ||
        m.market === "Kazakhstan"
      ) {
        return "russia_kz";
      }
      return "amea";
    default:
      return "amea";
  }
}

export interface CountryMapMeta {
  mapRegion: MapRegionKey;
  dmmmRegion: string;
  marketLabels: string[];
  countryAvg2026: number | null;
  regionalAvg2026: number;
}

function buildCountryMaps() {
  const isoToRegion = new Map<string, MapRegionKey>();
  const isoToMarkets = new Map<string, Market[]>();

  for (const m of markets) {
    const key = mapRegionKeyForMarket(m);
    const isos = MARKET_TO_ISO_A3[m.market] ?? [];
    for (const iso of isos) {
      isoToRegion.set(iso, key);
      const list = isoToMarkets.get(iso) ?? [];
      list.push(m);
      isoToMarkets.set(iso, list);
    }
  }

  const regionalAvgs = new Map<string, number>();
  const reportingKeys = [
    "Europe",
    "AMEA",
    REPORTING_REGION_INDIA,
    "LATAM",
    "Brazil",
    "North America",
    "Australia & Japan",
  ];
  for (const r of reportingKeys) {
    const slice = marketsForRegion(r);
    if (slice.length) regionalAvgs.set(r, round1(avg(slice.map((x) => x.score2026Exact)) ?? 0));
  }

  const isoToMeta = new Map<string, CountryMapMeta>();
  for (const [iso, mktList] of isoToMarkets) {
    const mapRegion = isoToRegion.get(iso)!;
    const dmmmRegion =
      mapRegion === "india" ? REPORTING_REGION_INDIA : MAP_REGION_TO_DMMM_REGION[mapRegion];
    isoToMeta.set(iso, {
      mapRegion,
      dmmmRegion,
      marketLabels: mktList.map(marketLabel),
      countryAvg2026: round1(avg(mktList.map((x) => x.score2026)) ?? 0),
      regionalAvg2026: regionalAvgs.get(dmmmRegion) ?? 0,
    });
  }

  return { isoToRegion, isoToMeta };
}

const built = buildCountryMaps();

export function isoAlpha3FromGeoId(numericId: string | number | undefined): string | null {
  if (numericId === undefined) return null;
  const n = typeof numericId === "string" ? parseInt(numericId, 10) : numericId;
  if (Number.isNaN(n)) return null;
  return iso31661.whereNumeric(String(n).padStart(3, "0"))?.alpha3 ?? null;
}

export function getCountryMeta(isoA3: string | null): CountryMapMeta | null {
  if (!isoA3) return null;
  return built.isoToMeta.get(isoA3) ?? null;
}

export function getFillForIso(isoA3: string | null): string {
  if (!isoA3) return "#e8ecf0";
  const key = built.isoToRegion.get(isoA3);
  if (!key) return "#e8ecf0";
  return MAP_REGION_COLORS[key];
}

export function legendEntries(): { key: MapRegionKey; label: string; color: string; count: number }[] {
  const counts = new Map<MapRegionKey, number>();
  for (const m of markets) {
    const key = mapRegionKeyForMarket(m);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return (Object.keys(MAP_REGION_LABELS) as MapRegionKey[])
    .filter((k) => (counts.get(k) ?? 0) > 0)
    .map((key) => ({
      key,
      label: MAP_REGION_LABELS[key],
      color: MAP_REGION_COLORS[key],
      count: counts.get(key) ?? 0,
    }));
}