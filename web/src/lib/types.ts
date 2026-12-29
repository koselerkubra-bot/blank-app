export type CapabilityKey =
  | "dmStrategy"
  | "contentMarketing"
  | "paidMedia"
  | "socialMedia"
  | "influencer"
  | "uxMobile"
  | "seoAio"
  | "dataAnalytics"
  | "marketingAutomation";

export interface GlobalMetrics {
  dmsCompletion: number | null;
  canvaUsage: number | null;
  trinityUsage: number | null;
  emplifiUsage: number | null;
  technicalUxHealth: number | null;
  seoHealth: number | null;
  schemaValidity: number | null;
  marketingCloud: number | null;
  listHealth: number | null;
}

export interface Market {
  id: string;
  region: string;
  area: string;
  market: string;
  bu: string;
  lighthouse: boolean;
  entrepreneursClub: boolean;
  dms: boolean;
  levelUp: boolean;
  score2023Lh: number | null;
  score2024: number | null;
  score2025: number | null;
  score2026Exact: number | null;
  score2026: number | null;
  changeVs2025: number | null;
  globalRank: number;
  budgetShownInRegionalViews?: boolean;
  target2027Overall: number | null;
  capabilities2026: Record<CapabilityKey, number | null>;
  capabilities2025: Record<CapabilityKey, number | null>;
  targets2027: Record<CapabilityKey, number | null>;
  globalMetrics: GlobalMetrics;
  paidMediaShareDigital2026: number | null;
  teamTimeFte: number | null;
  maseModules: number | null;
  campaignPlanning: string | null;
  agencies: string | null;
  toolsUsed: string | null;
  topGrowerChannels: string | null;
  notes: string | null;
}

export interface MaturityHistoryPoint {
  year: string;
  overall: number;
  marketsCompleted?: number | null;
}

export interface Dataset {
  scope?: string;
  marketCount: number;
  globalRankDenominator?: number;
  maturityHistory?: MaturityHistoryPoint[];
  maturityHistorySubtitle?: string;
  markets: Market[];
  reference: Record<string, unknown>[];
  capabilityLabels: Record<CapabilityKey, string>;
}

export type ViewId = "global" | "region" | "explore";