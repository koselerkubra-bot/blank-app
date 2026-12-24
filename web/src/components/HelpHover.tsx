import type { CSSProperties, ElementType, ReactNode } from "react";

interface Props {
  children: ReactNode;
  help: string;
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
}

const BLOCK_TAGS = new Set(["h1", "h2", "h3", "h4", "p", "div"]);

function displayClass(Tag: ElementType): string {
  const name = typeof Tag === "string" ? Tag : "";
  return BLOCK_TAGS.has(name) ? "block" : "inline-block";
}

/** Hover (or focus-within) popover for widget titles and KPI labels. */
export function HelpHover({ children, help, as: Tag = "span", className = "", style }: Props) {
  if (!help.trim()) {
    return (
      <Tag className={className} style={style}>
        {children}
      </Tag>
    );
  }
  const layout = displayClass(Tag);
  return (
    <Tag
      className={`group/help relative ${layout} max-w-full cursor-help underline decoration-slate-300 decoration-dotted underline-offset-2 ${className}`}
      style={style}
      tabIndex={0}
      aria-describedby={undefined}
    >
      {children}
      <span
        role="tooltip"
        className="pointer-events-none absolute left-0 top-[calc(100%+6px)] z-[200] hidden w-max max-w-[min(340px,calc(100vw-2rem))] rounded-lg border border-slate-700 bg-slate-900 px-3 py-2.5 text-xs font-normal normal-case leading-relaxed tracking-normal text-slate-50 shadow-xl group-hover/help:block group-focus-within/help:block"
      >
        {help}
      </span>
    </Tag>
  );
}