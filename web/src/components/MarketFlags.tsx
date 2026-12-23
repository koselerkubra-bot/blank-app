import type { Market } from "../lib/types";

const items = [
  { key: "lighthouse" as const, label: "LH", title: "Lighthouse" },
  { key: "entrepreneursClub" as const, label: "EC", title: "DM Entrepreneurs Club" },
  { key: "dms" as const, label: "DMS", title: "DMS completed" },
  { key: "levelUp" as const, label: "LU", title: "LevelUp" },
];

export function MarketFlags({ market }: { market: Market }) {
  return (
    <span className="inline-flex flex-wrap gap-1">
      {items.map((i) =>
        market[i.key] ? (
          <span
            key={i.key}
            title={i.title}
            className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-900"
          >
            {i.label}
          </span>
        ) : null,
      )}
    </span>
  );
}