import type { ReactNode } from "react";
import type { Market } from "../lib/types";

export function ProvisionalStar({ market }: { market: Market }) {
  if (!market.provisionalScoreNote) return null;
  return (
    <span className="ml-0.5 text-amber-600" title={market.provisionalScoreNote} aria-label="Provisional score">
      *
    </span>
  );
}

export function NewMarketBadge({ market }: { market: Market }) {
  if (!market.newIn2026) return null;
  return (
    <span className="ml-1.5 inline-flex rounded-full bg-violet-100 px-1.5 py-0.5 text-[10px] font-semibold uppercase text-violet-800">
      new
    </span>
  );
}

export function MarketScoreLabel({ market, children }: { market: Market; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-0.5">
      {children}
      <ProvisionalStar market={market} />
    </span>
  );
}