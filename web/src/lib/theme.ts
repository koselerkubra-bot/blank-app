import type { CapabilityKey } from "./types";

/** Brand chrome */
export const SYNGENTA_NAVY = "#003366";
export const SYNGENTA_GREEN = "#009a44";

export const REGION_COLORS: Record<string, string> = {
  Europe: "#2563eb",
  AMEA: "#d97706",
  LATAM: "#7c3aed",
  Brazil: "#db2777",
  "North America": "#0891b2",
  "Australia & Japan": "#4f46e5",
};

export function regionColor(region: string): string {
  return REGION_COLORS[region] ?? "#475569";
}

/** Colorblind-friendly distinct hues per capability */
export const CAPABILITY_COLORS: Record<CapabilityKey, string> = {
  dmStrategy: "#0072B2",
  contentMarketing: "#E69F00",
  paidMedia: "#CC79A7",
  socialMedia: "#56B4E9",
  influencer: "#D55E00",
  uxMobile: "#009E73",
  seoAio: "#F0E442",
  dataAnalytics: "#882E72",
  marketingAutomation: "#117733",
};

export const YEAR_2025 = "#94a3b8";
export const YEAR_2026 = "#4338ca";

export const YOY_UP = "#ea580c";
export const YOY_DOWN = "#0284c7";

export const PROGRAMME_STYLES = {
  lighthouse: {
    label: "Lighthouse",
    short: "LH",
    bg: "bg-fuchsia-100",
    text: "text-fuchsia-900",
    ring: "ring-fuchsia-300",
    hex: "#c026d3",
  },
  entrepreneursClub: {
    label: "Entrepreneurs Club",
    short: "EC",
    bg: "bg-emerald-100",
    text: "text-emerald-900",
    ring: "ring-emerald-300",
    hex: "#059669",
  },
  dms: {
    label: "DMS",
    short: "DMS",
    bg: "bg-sky-100",
    text: "text-sky-900",
    ring: "ring-sky-300",
    hex: "#0284c7",
  },
  levelUp: {
    label: "LevelUp",
    short: "LU",
    bg: "bg-orange-100",
    text: "text-orange-900",
    ring: "ring-orange-300",
    hex: "#ea580c",
  },
} as const;

export const SCORE_BAND_COLORS = [
  "#fecaca",
  "#fed7aa",
  "#fde68a",
  "#bef264",
  "#86efac",
  "#6ee7b7",
  "#5eead4",
];