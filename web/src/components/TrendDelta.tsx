import { DELTA_DOWN, DELTA_NEUTRAL, DELTA_UP } from "../lib/theme";

export { deltaArrowPrefix } from "../lib/deltaFormat";

/** Score / capability delta: up = green, down = red, flat = grey dash. */
export function TrendDelta({
  value,
  className = "",
  decimals = 1,
  signed = true,
}: {
  value: number | null | undefined;
  className?: string;
  decimals?: number;
  signed?: boolean;
}) {
  if (value == null || Number.isNaN(value)) {
    return <span className={`text-slate-400 ${className}`}>—</span>;
  }
  const fmt = Math.abs(value).toFixed(decimals);
  if (value > 0) {
    return (
      <span className={`inline-flex items-center gap-0.5 font-semibold ${className}`} style={{ color: DELTA_UP }}>
        <span aria-hidden>↑</span>
        {signed ? `+${fmt}` : fmt}
      </span>
    );
  }
  if (value < 0) {
    return (
      <span className={`inline-flex items-center gap-0.5 font-semibold ${className}`} style={{ color: DELTA_DOWN }}>
        <span aria-hidden>↓</span>
        {signed ? `-${fmt}` : fmt}
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-0.5 font-medium text-slate-500 ${className}`}>
      <span aria-hidden style={{ color: DELTA_NEUTRAL }}>
        —
      </span>
      {signed ? "0.0" : fmt}
    </span>
  );
}
