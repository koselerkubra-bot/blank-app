import type { ReactNode } from "react";
import { HelpHover } from "./HelpHover";
import { WIDGET_HELP } from "../lib/dashboardHelp";

const STRIP_COLORS = [
  "#0d9488",
  "#2563eb",
  "#7c3aed",
  "#0891b2",
  "#d97706",
  "#e11d48",
  "#059669",
  "#4f46e5",
] as const;

export function stripColor(index: number): string {
  return STRIP_COLORS[index % STRIP_COLORS.length]!;
}

interface Props {
  title: string;
  subtitle: string;
  children: ReactNode;
  className?: string;
  bodyClassName?: string;
  accentIndex?: number;
  accent?: string;
  /** Lookup extended hover help in dashboardHelp.WIDGET_HELP */
  helpId?: string;
  titleHelp?: string;
  subtitleHelp?: string;
}

export function BiWidget({
  title,
  subtitle,
  children,
  className = "",
  bodyClassName = "h-64 md:h-72",
  accentIndex = 0,
  accent,
  helpId,
  titleHelp,
  subtitleHelp,
}: Props) {
  const strip = accent ?? stripColor(accentIndex);
  const help = helpId ? WIDGET_HELP[helpId] : undefined;
  const tHelp = titleHelp ?? help?.title ?? "";
  const sHelp = subtitleHelp ?? help?.subtitle ?? "";
  return (
    <article
      className={`overflow-hidden rounded-2xl bg-white shadow-md shadow-slate-200/80 ring-1 ring-slate-200/60 ${className}`}
    >
      <div className="h-1.5 w-full" style={{ backgroundColor: strip }} />
      <div className="px-4 pb-4 pt-3 md:px-5 md:pb-5 md:pt-4">
        <HelpHover as="h2" help={tHelp} className="text-sm font-bold tracking-tight text-slate-900 md:text-base">
          {title}
        </HelpHover>
        <HelpHover
          as="p"
          help={sHelp}
          className="mt-1 text-xs leading-relaxed text-slate-500 md:text-sm"
        >
          {subtitle}
        </HelpHover>
        <div className={`mt-3 ${bodyClassName}`}>{children}</div>
      </div>
    </article>
  );
}