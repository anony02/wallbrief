import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const originalEnv = { ...process.env };
const originalFetch = global.fetch;

describe("finnhub services", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    global.fetch = originalFetch;
    vi.resetModules();
  });

  describe("fetchMarketSnapshot", () => {
    it("returns placeholder indices when FINNHUB_API_KEY is missing", async () => {
      delete process.env.FINNHUB_API_KEY;
      vi.resetModules();
      const { fetchMarketSnapshot } = await import("./finnhub");

      const snap = await fetchMarketSnapshot();
      expect(snap.indices.every((i) => i.value === "—")).toBe(true);
      expect(snap.sectors).toEqual([]);
    });

    it("parses successful quote responses and skips failed sectors", async () => {
      process.env.FINNHUB_API_KEY = "test-key";
      vi.resetModules();
      const { fetchMarketSnapshot } = await import("./finnhub");

      const fetchMock = vi.fn(async (input: string) => {
        if (input.includes("symbol=SPY")) {
          return new Response(JSON.stringify({ c: 500, dp: 1.5 }), { status: 200 });
        }
        if (input.includes("symbol=QQQ")) {
          return new Response(JSON.stringify({ c: 450, dp: -0.5 }), { status: 200 });
        }
        if (input.includes("symbol=DIA")) {
          return new Response("server error", { status: 500 });
        }
        if (input.includes("symbol=XLK")) {
          return new Response(JSON.stringify({ c: 200, dp: 2.1 }), { status: 200 });
        }
        return new Response("not found", { status: 404 });
      });
      global.fetch = fetchMock as unknown as typeof fetch;

      const snap = await fetchMarketSnapshot();

      expect(snap.indices[0]).toMatchObject({ name: "S&P 500", positive: true, change: "+1.50%" });
      expect(snap.indices[1]).toMatchObject({ name: "NASDAQ", positive: false, change: "-0.50%" });
      // failed DIA falls back to placeholder
      expect(snap.indices[2]).toMatchObject({ name: "DOW", value: "—" });

      // only XLK is OK; others 404 so skipped
      expect(snap.sectors).toEqual([
        { name: "기술", ticker: "XLK", change: "+2.10%", positive: true },
      ]);
    });

    it("uses a placeholder when the quote price is zero or invalid", async () => {
      process.env.FINNHUB_API_KEY = "test-key";
      vi.resetModules();
      const { fetchMarketSnapshot } = await import("./finnhub");

      global.fetch = vi.fn(
        async () => new Response(JSON.stringify({ c: 0, dp: 1 }), { status: 200 }),
      ) as unknown as typeof fetch;

      const snap = await fetchMarketSnapshot();
      expect(snap.indices.every((i) => i.value === "—")).toBe(true);
    });
  });

  describe("fetchMarketNews", () => {
    it("throws when FINNHUB_API_KEY is missing", async () => {
      delete process.env.FINNHUB_API_KEY;
      vi.resetModules();
      const { fetchMarketNews } = await import("./finnhub");

      await expect(fetchMarketNews(new Date())).rejects.toThrow(/FINNHUB_API_KEY/);
    });

    it("filters items below the since cutoff and respects the cap", async () => {
      process.env.FINNHUB_API_KEY = "test-key";
      vi.resetModules();
      const { fetchMarketNews } = await import("./finnhub");

      const since = new Date("2026-01-01T00:00:00Z");
      const sinceUnix = Math.floor(since.getTime() / 1000);

      const items = [
        // before cutoff — skipped
        {
          datetime: sinceUnix - 10,
          headline: "old",
          summary: "old",
          source: "A",
          url: "u",
          category: "g",
          id: 1,
          image: "",
          related: "",
        },
        // in window
        ...Array.from({ length: 5 }, (_, i) => ({
          datetime: sinceUnix + i,
          headline: `h${i}`,
          summary: `s${i}`,
          source: "A",
          url: "u",
          category: "g",
          id: i + 2,
          image: "",
          related: "",
        })),
      ];

      global.fetch = vi.fn(
        async () => new Response(JSON.stringify(items), { status: 200 }),
      ) as unknown as typeof fetch;

      const news = await fetchMarketNews(since, 3);
      expect(news).toHaveLength(3);
      // sorted desc by datetime, so newest first
      expect(news[0]!.headline).toBe("h4");
      expect(news[2]!.headline).toBe("h2");
    });

    it("throws when finnhub returns a non-OK status", async () => {
      process.env.FINNHUB_API_KEY = "test-key";
      vi.resetModules();
      const { fetchMarketNews } = await import("./finnhub");

      global.fetch = vi.fn(
        async () => new Response("upstream down", { status: 502 }),
      ) as unknown as typeof fetch;

      await expect(fetchMarketNews(new Date())).rejects.toThrow(/502/);
    });
  });
});
