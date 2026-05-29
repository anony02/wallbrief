import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BRIEFING_ARTICLE_COUNT } from "@/lib/briefing-config";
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

function buildGeneratedJson(count: number) {
  return {
    summary: "오늘의 시장은 혼조세였습니다.",
    tags: ["매크로", "실적"],
    articles: Array.from({ length: count }, (_, i) => ({
      category: "매크로",
      title: `제목 ${i}`,
      excerpt: `요약 ${i}`,
      body: "본문",
      sentiment: "neutral" as const,
      keyTakeaways: ["요점"],
    })),
  };
}

describe("summarizeNews", () => {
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
    const { summarizeNews } = await import("./openai");

    await expect(summarizeNews(buildNews(BRIEFING_ARTICLE_COUNT))).rejects.toThrow(
      /OPENAI_API_KEY/,
    );
  });

  it("throws when candidate count is below the briefing target", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { summarizeNews } = await import("./openai");

    await expect(summarizeNews(buildNews(BRIEFING_ARTICLE_COUNT - 1))).rejects.toThrow(
      /Not enough news/,
    );
  });

  it("parses and returns a valid briefing on success", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { summarizeNews } = await import("./openai");

    createMock.mockResolvedValueOnce({
      choices: [
        { message: { content: JSON.stringify(buildGeneratedJson(BRIEFING_ARTICLE_COUNT)) } },
      ],
    });

    const result = await summarizeNews(buildNews(BRIEFING_ARTICLE_COUNT));
    expect(result.articles).toHaveLength(BRIEFING_ARTICLE_COUNT);
    expect(result.tags).toEqual(["매크로", "실적"]);
    expect(createMock).toHaveBeenCalledOnce();
  });

  it("throws when the model returns an empty body", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { summarizeNews } = await import("./openai");

    createMock.mockResolvedValueOnce({ choices: [{ message: { content: "" } }] });

    await expect(summarizeNews(buildNews(BRIEFING_ARTICLE_COUNT))).rejects.toThrow(
      /Empty OpenAI response/,
    );
  });

  it("retries when the article count is wrong and succeeds on the second attempt", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { summarizeNews } = await import("./openai");

    createMock
      .mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify(buildGeneratedJson(BRIEFING_ARTICLE_COUNT - 1)),
            },
          },
        ],
      })
      .mockResolvedValueOnce({
        choices: [
          {
            message: {
              content: JSON.stringify(buildGeneratedJson(BRIEFING_ARTICLE_COUNT)),
            },
          },
        ],
      });

    const result = await summarizeNews(buildNews(BRIEFING_ARTICLE_COUNT));
    expect(result.articles).toHaveLength(BRIEFING_ARTICLE_COUNT);
    expect(createMock).toHaveBeenCalledTimes(2);
  });

  it("fails with a clear message after repeated invalid article counts", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { summarizeNews } = await import("./openai");

    createMock.mockResolvedValue({
      choices: [
        {
          message: {
            content: JSON.stringify(buildGeneratedJson(BRIEFING_ARTICLE_COUNT - 2)),
          },
        },
      ],
    });

    await expect(summarizeNews(buildNews(BRIEFING_ARTICLE_COUNT))).rejects.toThrow(
      /invalid briefing after 3 attempts.*last articles count: 8/,
    );
    expect(createMock).toHaveBeenCalledTimes(3);
  });
});
