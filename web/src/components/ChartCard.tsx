import type { ReactNode } from "react";
import { Card } from "./KpiCards";

interface Props {
  title: string;
  subtitle: string;
  children: ReactNode;
  className?: string;
  chartClassName?: string;
  tall?: boolean;
}

export function ChartCard({
  title,
  subtitle,
  children,
  className,
  chartClassName,
  tall,
}: Props) {
  return (
    <Card className={`p-5 md:p-6 ${className ?? ""}`}>
      <header className="mb-4 border-b border-slate-100 pb-3">
        <h2 className="text-base font-semibold text-slate-800 md:text-lg">{title}</h2>
        <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{subtitle}</p>
      </header>
      <div className={chartClassName ?? (tall ? "h-80 md:h-96" : "h-72 md:h-80")}>{children}</div>
    </Card>
  );
}