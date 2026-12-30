/** Plain-text arrow prefix for tooltips and insights. */
export function deltaArrowPrefix(value: number): string {
  if (value > 0) return "↑ ";
  if (value < 0) return "↓ ";
  return "— ";
}

export function formatSignedDelta(value: number, digits = 1): string {
  if (value > 0) return `+${value.toFixed(digits)}`;
  if (value < 0) return value.toFixed(digits);
  return "0.0";
}