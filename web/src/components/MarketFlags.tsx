import { PROGRAMME_STYLES } from "../lib/theme";
import type { Market } from "../lib/types";

const items = [
  { key: "lighthouse" as const, style: PROGRAMME_STYLES.lighthouse },
  { key: "entrepreneursClub" as const, style: PROGRAMME_STYLES.entrepreneursClub },
  { key: "dms" as const, style: PROGRAMME_STYLES.dms },
  { key: "levelUp" as const, style: PROGRAMME_STYLES.levelUp },
];

export function ProgrammeIcon({
  programmeKey,
  size = 20,
  className = "",
}: {
  programmeKey: keyof typeof PROGRAMME_STYLES;
  size?: number;
  className?: string;
}) {
  const style = PROGRAMME_STYLES[programmeKey];
  const src = style.logo;
  return (
    <img
      src={src}
      alt=""
      width={size}
      height={size}
      className={`inline-block shrink-0 object-contain ${className}`}
      aria-hidden
    />
  );
}

export function MarketFlags({ market, size = "sm" }: { market: Market; size?: "sm" | "md" }) {
  const imgSize = size === "md" ? 22 : 18;
  const pad = size === "md" ? "px-2 py-1 text-xs gap-1.5" : "px-1.5 py-0.5 text-[10px] gap-1";
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {items.map((i) =>
        market[i.key] ? (
          <span
            key={i.key}
            title={i.style.label}
            className={`inline-flex items-center rounded-md font-semibold ring-1 ring-inset ${i.style.bg} ${i.style.text} ${i.style.ring} ${pad}`}
          >
            <ProgrammeIcon programmeKey={i.key} size={imgSize} />
            <span className="sr-only">{i.style.label}</span>
            <span aria-hidden className="max-w-[4.5rem] truncate font-bold">
              {i.style.short}
            </span>
          </span>
        ) : null,
      )}
    </span>
  );
}