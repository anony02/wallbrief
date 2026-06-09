import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import type { MarketNewsItem } from "@/lib/services/finnhub";

const createMock = vi.fn();

vi.mock("openai", () => ({
  default: class MockOpenAI {
    chat = { completions: { create: createMock } };
  },
}));

function buildNews(count: number): MarketNewsItem[] {
  return Array.from({ length: count }, (_, i) => ({
    headline: `Headline ${i}`,
    summary: `Summary ${i}`,
    source: "Reuters",
    datetime: Math.floor(Date.now() / 1000),
    url: `https://example.com/${i}`,
  }));
}

function buildSentimentJson(overrides: Record<string, unknown> = {}) {
  return {
    score: 42,
    summary: "연준의 금리 인하 기대가 위험 선호 심리를 끌어올렸습니다.",
    drivers: ["연준 비둘기 신호", "빅테크 실적 호조"],
    ...overrides,
  };
}

function mockResponse(content: string) {
  return { choices: [{ message: { content } }] };
}

describe("scoreSentiment", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    createMock.mockReset();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.resetModules();
  });

  it("throws when OPENAI_API_KEY is missing", async () => {
    delete process.env.OPENAI_API_KEY;
    vi.resetModules();
    const { scoreSentiment } = await import("./sentiment");

    await expect(scoreSentiment(buildNews(5))).rejects.toThrow(/OPENAI_API_KEY/);
  });

  it("throws when there are no news candidates", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { scoreSentiment } = await import("./sentiment");

    await expect(scoreSentiment([])).rejects.toThrow(/No news candidates/);
  });

  it("parses and returns a valid sentiment on success", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { scoreSentiment } = await import("./sentiment");

    createMock.mockResolvedValueOnce(mockResponse(JSON.stringify(buildSentimentJson())));

    const result = await scoreSentiment(buildNews(5));
    expect(result.score).toBe(42);
    expect(result.drivers).toHaveLength(2);
    expect(createMock).toHaveBeenCalledOnce();
  });

  it("rounds a fractional score to an integer", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { scoreSentiment } = await import("./sentiment");

    createMock.mockResolvedValueOnce(
      mockResponse(JSON.stringify(buildSentimentJson({ score: 67.4 }))),
    );

    const result = await scoreSentiment(buildNews(5));
    expect(result.score).toBe(67);
  });

  it("throws when the model returns an empty body", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { scoreSentiment } = await import("./sentiment");

    createMock.mockResolvedValueOnce(mockResponse(""));

    await expect(scoreSentiment(buildNews(5))).rejects.toThrow(/Empty OpenAI response/);
  });

  it("retries when the score is out of range and succeeds on the second attempt", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { scoreSentiment } = await import("./sentiment");

    createMock
      .mockResolvedValueOnce(mockResponse(JSON.stringify(buildSentimentJson({ score: 250 }))))
      .mockResolvedValueOnce(mockResponse(JSON.stringify(buildSentimentJson())));

    const result = await scoreSentiment(buildNews(5));
    expect(result.score).toBe(42);
    expect(createMock).toHaveBeenCalledTimes(2);
  });

  it("fails with a clear message after repeated invalid responses", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { scoreSentiment } = await import("./sentiment");

    createMock.mockResolvedValue(mockResponse(JSON.stringify(buildSentimentJson({ drivers: [] }))));

    await expect(scoreSentiment(buildNews(5))).rejects.toThrow(
      /invalid sentiment after 3 attempts/,
    );
    expect(createMock).toHaveBeenCalledTimes(3);
  });
});
