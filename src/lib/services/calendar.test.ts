import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const originalEnv = { ...process.env };
const originalFetch = global.fetch;

// A Monday inside the window leading up to the 2026-06-17 FOMC decision.
const FROM = new Date("2026-06-15T03:00:00Z");

describe("calendar service", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    global.fetch = originalFetch;
    vi.resetModules();
  });

  describe("getUpcomingMarketEvents", () => {
    it("returns only FOMC events (no estimates) when FINNHUB_API_KEY is missing", async () => {
      delete process.env.FINNHUB_API_KEY;
      vi.resetModules();
      const { getUpcomingMarketEvents } = await import("./calendar");

      const events = await getUpcomingMarketEvents({ from: FROM });

      expect(events).toHaveLength(1);
      expect(events[0]).toMatchObject({ type: "fomc", date: "2026-06-17" });
    });

    it("filters earnings to the watchlist and merges FOMC ahead of same-day earnings", async () => {
      process.env.FINNHUB_API_KEY = "test-key";
      vi.resetModules();
      const { getUpcomingMarketEvents } = await import("./calendar");

      const fetchMock = vi.fn(
        async () =>
          new Response(
            JSON.stringify({
              earningsCalendar: [
                {
                  date: "2026-06-16",
                  symbol: "AAPL",
                  hour: "amc",
                  epsEstimate: 1.5,
                  revenueEstimate: 88e9,
                },
                {
                  date: "2026-06-17",
                  symbol: "NVDA",
                  hour: "bmo",
                  epsEstimate: 0.8,
                  revenueEstimate: 25e9,
                },
                // not on the watchlist — dropped
                {
                  date: "2026-06-16",
                  symbol: "ZZZZ",
                  hour: "amc",
                  epsEstimate: 9,
                  revenueEstimate: 1e9,
                },
              ],
            }),
            { status: 200 },
          ),
      );
      global.fetch = fetchMock as unknown as typeof fetch;

      const events = await getUpcomingMarketEvents({ from: FROM });

      // AAPL (6/16), then FOMC + NVDA (6/17, macro first). ZZZZ filtered out.
      expect(events.map((e) => e.label)).toEqual(["AAPL", "FOMC 정례회의 · 기준금리 결정", "NVDA"]);
      expect(events[0]).toMatchObject({ session: "amc", epsEstimate: 1.5 });
    });

    it("degrades to FOMC-only when the earnings request fails", async () => {
      process.env.FINNHUB_API_KEY = "test-key";
      vi.resetModules();
      const { getUpcomingMarketEvents } = await import("./calendar");

      global.fetch = vi.fn(
        async () => new Response("error", { status: 500 }),
      ) as unknown as typeof fetch;

      const events = await getUpcomingMarketEvents({ from: FROM });
      expect(events.every((e) => e.type === "fomc")).toBe(true);
    });
  });

  describe("formatters", () => {
    it("formats EPS, revenue, session, and date", async () => {
      vi.resetModules();
      const { formatEpsEstimate, formatRevenueEstimate, sessionLabel, formatEventDate } =
        await import("./calendar");

      expect(formatEpsEstimate(1.234)).toBe("$1.23");
      expect(formatEpsEstimate(-0.5)).toBe("-$0.50");
      expect(formatEpsEstimate(null)).toBeNull();

      expect(formatRevenueEstimate(88.5e9)).toBe("$88.5B");
      expect(formatRevenueEstimate(1.2e12)).toBe("$1.20T");
      expect(formatRevenueEstimate(0)).toBeNull();

      expect(sessionLabel("amc")).toBe("장후");
      expect(sessionLabel(null)).toBeNull();

      expect(formatEventDate("2026-06-17")).toBe("6/17 (수)");
    });
  });
});
