/**
 * Pure helpers mapping a 0..100 market-sentiment score to its display band, the
 * standard Fear & Greed scale. Kept framework-free so the gauge, trend, and tests
 * can all share one source of truth for labels and colors.
 * 0 = 극도의 공포, 50 = 중립, 100 = 극도의 탐욕.
 */

export type SentimentBand = {
  key: "extreme-fear" | "fear" | "neutral" | "greed" | "extreme-greed";
  label: string;
  /** Tailwind text color class. */
  textClass: string;
  /** Hex used for SVG strokes/fills where a class can't reach. */
  hex: string;
};

const BANDS: SentimentBand[] = [
  { key: "extreme-fear", label: "극도의 공포", textClass: "text-red-500", hex: "#ef4444" },
  { key: "fear", label: "공포", textClass: "text-orange-400", hex: "#fb923c" },
  { key: "neutral", label: "중립", textClass: "text-amber-400", hex: "#fbbf24" },
  { key: "greed", label: "탐욕", textClass: "text-lime-500", hex: "#84cc16" },
  { key: "extreme-greed", label: "극도의 탐욕", textClass: "text-emerald-500", hex: "#10b981" },
];

/** Clamp any number into the valid 0..100 gauge range. */
export function clampScore(score: number): number {
  if (!Number.isFinite(score)) return 0;
  return Math.max(0, Math.min(100, Math.round(score)));
}

export function sentimentBand(score: number): SentimentBand {
  const s = clampScore(score);
  if (s < 25) return BANDS[0]!;
  if (s < 45) return BANDS[1]!;
  if (s < 55) return BANDS[2]!;
  if (s < 75) return BANDS[3]!;
  return BANDS[4]!;
}

/** Score is already 0..100; exposed for positioning a needle/marker along the track. */
export function scoreToPercent(score: number): number {
  return clampScore(score);
}
