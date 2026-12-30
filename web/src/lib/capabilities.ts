import type { CapabilityKey } from "./types";

export const CAPABILITY_KEYS: CapabilityKey[] = [
  "dmStrategy",
  "contentMarketing",
  "paidMedia",
  "socialMedia",
  "influencer",
  "uxMobile",
  "seoAio",
  "dataAnalytics",
  "marketingAutomation",
];

export const SCORE_BANDS = [
  { label: "0.0 – 0.9", min: 0, max: 0.95 },
  { label: "1.0 – 1.4", min: 1.0, max: 1.45 },
  { label: "1.5 – 1.9", min: 1.5, max: 1.95 },
  { label: "2.0 – 2.4", min: 2.0, max: 2.45 },
  { label: "2.5 – 2.9", min: 2.5, max: 2.95 },
  { label: "3.0 – 3.4", min: 3.0, max: 3.45 },
  { label: "3.5 – 4.0", min: 3.5, max: 4.01 },
];