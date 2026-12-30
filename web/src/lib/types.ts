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
  lighthouseInAverages?: boolean;
  entrepreneursClub: boolean;
  dms: boolean;
  levelUp: boolean;
  newIn2026?: boolean;
  score2023Lh: number | null;
  score2024: number | null;
  score2025: number | null;
  score2026Exact: number | null;
  score2026: number | null;
  changeVs2025: number | null;
  globalRank: number;
  budgetShownInRegionalViews?: boolean;
  target2027Overall: number | null;
  plannedChange2027?: string | number | null;
  provisionalScoreNote?: string | null;
  decisionDataNote?: string | null;
  capabilities2026: Record<CapabilityKey, number | null>;
  capabilities2025: Record<CapabilityKey, number | null>;
  targets2027: Record<CapabilityKey, number | null>;
  globalMetrics: GlobalMetrics;
  digitalShareAp2025?: number | null;
  digitalShareAp2026?: number | null;
  paidMediaShareDigital2026: number | null;
  teamTimeFte: number | null;
  maseModules: number | null;
  allMaSEModules?: boolean;
  campaignPlanning: string | null;
}

export interface MaturityHistoryPoint {
  year: string;
  overall: number;
  marketsCompleted?: number | null;
}

export interface ContextAllMarkets2026 {
  dmmsCompleted2026: number;
  cpCount: number;
  seedsCount: number;
  overall2026: number;
}

export interface QuestionScoreRow {
  market: string;
  region: string;
  area: string;
  capability: string;
  row: number | null;
  skill: string;
  selfRating: unknown;
  scoreUsed: number | null;
  howSet: string;
  target2027: number | null;
  comment: string;
  pExcluded: boolean;
}

export interface GlobalMetricRow {
  region: string;
  area: string;
  market: string;
  metric: string;
  score: number;
}

export interface Dataset {
  scope?: string;
  marketCount: number;
  globalRankDenominator?: number;
  maturityHistory?: MaturityHistoryPoint[];
  maturityHistorySubtitle?: string;
  contextAllMarkets2026?: ContextAllMarkets2026 | null;
  markets: Market[];
  capabilityLabels: Record<CapabilityKey, string>;
  questionBank?: Record<string, unknown>[];
  questionScores?: QuestionScoreRow[];
  globalMetricsRows?: GlobalMetricRow[];
  lighthouseMarkets?: Record<string, unknown>[];
  dataIssues?: Record<string, unknown>[];
  reconciliation?: Record<string, unknown>[];
  gqTools?: Record<string, unknown>[];
  gqGrowerChannels?: Record<string, unknown>[];
  methodNotes?: string[];
}

export type ViewId =
  | "global"
  | "region"
  | "movers"
  | "explore"
  | "capabilities"
  | "programmes"
  | "globalMetrics"
  | "generalQuestions"
  | "questionLevel"
  | "dataNotes";