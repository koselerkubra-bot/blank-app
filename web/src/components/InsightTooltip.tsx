import type { ReactNode } from "react";

interface Props {
  insight: string;
  children: ReactNode;
  className?: string;
}

/** Wraps chart segments with title-based browser tooltip plus rich insight text. */
export function InsightTooltip({ insight, children, className }: Props) {
  return (
    <g className={className} style={{ cursor: "pointer" }}>
      <title>{insight}</title>
      {children}
    </g>
  );
}

export function HtmlInsightTooltip({
  insight,
  children,
}: {
  insight: string;
  children: ReactNode;
}) {
  return (
    <span title={insight} className="cursor-default">
      {children}
    </span>
  );
}