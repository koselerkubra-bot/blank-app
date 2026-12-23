import { PROGRAMME_STYLES } from "../lib/theme";
import type { Market } from "../lib/types";

const items = [
  { key: "lighthouse" as const, style: PROGRAMME_STYLES.lighthouse },
  { key: "entrepreneursClub" as const, style: PROGRAMME_STYLES.entrepreneursClub },
  { key: "dms" as const, style: PROGRAMME_STYLES.dms },
  { key: "levelUp" as const, style: PROGRAMME_STYLES.levelUp },
];

export function MarketFlags({ market, size = "sm" }: { market: Market; size?: "sm" | "md" }) {
  const pad = size === "md" ? "px-2.5 py-1 text-xs" : "px-1.5 py-0.5 text-[10px]";
  return (
    <span className="inline-flex flex-wrap gap-1.5">
      {items.map((i) =>
        market[i.key] ? (
          <span
            key={i.key}
            title={i.style.label}
            className={`rounded-md font-bold ring-1 ring-inset ${i.style.bg} ${i.style.text} ${i.style.ring} ${pad}`}
          >
            {i.style.short}
          </span>
        ) : null,
      )}
    </span>
  );
}