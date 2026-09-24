/** Format angka gaya Indonesia: -1.797.649 */
export function formatID(n: number): string {
  if (!Number.isFinite(n)) return "";
  const hasDecimal = Math.abs(n % 1) > 0.004;
  return new Intl.NumberFormat("id-ID", {
    minimumFractionDigits: hasDecimal ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(n);
}
