// Small display helpers shared by the /design components (client-safe).

/** 4379179 → "4.38M", 850000 → "850K". */
export function shortPrice(n: number | null | undefined): string {
  if (n == null || n <= 0) return "—";
  if (n >= 1_000_000) {
    const m = n / 1_000_000;
    return `${m >= 10 ? m.toFixed(1) : m.toFixed(2)}`.replace(/\.?0+$/, "") + "M";
  }
  return `${Math.round(n / 1000)}K`;
}

/** "4.4M – 24.2M EGP", or one price when both ends match. */
export function priceRange(
  a: number | null | undefined,
  b: number | null | undefined
): string {
  if (!a && !b) return "—";
  if (!b || a === b) return `${shortPrice(a ?? b)} EGP`;
  return `${shortPrice(a)} – ${shortPrice(b)} EGP`;
}

/** "1 – 4" or "3" for number ranges; "" when unknown. */
export function span(a: number | null, b: number | null): string {
  if (a == null && b == null) return "";
  if (a == null || b == null || a === b) return String(a ?? b);
  return `${a} – ${b}`;
}

export const fmt = (n: number) => n.toLocaleString("en-US");

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_AR = ["يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو", "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"];
/** "2026-12-09" → "9 Dec" / "9 ديسمبر". */
export function shortDate(iso: string | null | undefined, ar = false): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso ?? "");
  if (!m) return "";
  return `${Number(m[3])} ${(ar ? MONTHS_AR : MONTHS_EN)[Number(m[2]) - 1]}`;
}
