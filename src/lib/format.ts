const DAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"] as const;

export function formatBriefingDate(dateStr: string) {
  const date = new Date(`${dateStr}T12:00:00`);
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const day = DAY_NAMES[date.getDay()];
  return `${y}.${m}.${d} (${day})`;
}

export function sentimentLabel(
  sentiment: "positive" | "neutral" | "negative",
): string {
  const map = { positive: "긍정", neutral: "중립", negative: "부정" } as const;
  return map[sentiment];
}

export function sentimentColor(
  sentiment: "positive" | "neutral" | "negative",
): string {
  const map = {
    positive: "text-emerald-500",
    neutral: "text-amber-500",
    negative: "text-red-400",
  } as const;
  return map[sentiment];
}
