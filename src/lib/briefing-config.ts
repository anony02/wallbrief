/** Max Finnhub articles sent to OpenAI after the time-window filter. */
export const NEWS_CANDIDATE_CAP = 40;

/** Articles included in each daily briefing. */
export const BRIEFING_ARTICLE_COUNT = 10;

/** Fallback news window when no prior briefing exists (ms). */
export const NEWS_WINDOW_FALLBACK_MS = 24 * 60 * 60 * 1000;
