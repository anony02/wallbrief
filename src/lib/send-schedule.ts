import type { SubscriberFrequency } from "@/lib/db/schema";

/** KST calendar date (`YYYY-MM-DD`) for the given instant. */
export function kstDateString(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul" }).format(date);
}

/**
 * KST day of week as a number: 0 = Sunday … 6 = Saturday.
 * A calendar date's weekday is fixed regardless of time, so anchoring the KST
 * date at midnight UTC and reading `getUTCDay()` is timezone-safe.
 */
export function kstWeekday(date: Date): number {
  return new Date(`${kstDateString(date)}T00:00:00Z`).getUTCDay();
}

/**
 * Whether a subscriber on the given frequency should receive a briefing today (KST).
 * - `daily`: every day
 * - `weekdays`: Monday–Friday
 * - `weekly`: Monday only
 */
export function isFrequencyDueOn(frequency: SubscriberFrequency, date: Date): boolean {
  const weekday = kstWeekday(date);
  switch (frequency) {
    case "daily":
      return true;
    case "weekdays":
      return weekday >= 1 && weekday <= 5;
    case "weekly":
      return weekday === 1;
    default:
      return false;
  }
}

/**
 * Select the articles a subscriber should receive given their category preferences.
 *
 * Empty preferences → all articles. Otherwise we match article categories against
 * the chosen categories (case-insensitive). Article categories are free-text and
 * may not line up with the preset preference vocabulary yet (see issue #54 note on
 * category normalization), so when nothing matches we fall back to the full set
 * rather than sending an empty briefing.
 */
export function selectArticlesForCategories<T extends { category: string }>(
  articles: T[],
  categories: string[],
): T[] {
  if (categories.length === 0) return articles;
  const wanted = new Set(categories.map((c) => c.toLowerCase()));
  const matched = articles.filter((a) => wanted.has(a.category.toLowerCase()));
  return matched.length > 0 ? matched : articles;
}
