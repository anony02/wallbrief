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

function buildDebateJson(overrides: Record<string, unknown> = {}) {
  return {
    topic: "엔비디아 실적, 랠리의 끝인가 시작인가",
    context: "엔비디아 실적 발표를 앞두고 시장의 기대와 우려가 엇갈리고 있습니다.",
    tags: ["빅테크", "실적"],
    bull: { argument: "수요는 여전히 견조합니다.", points: ["데이터센터 성장", "마진 개선"] },
    bear: { argument: "밸류에이션 부담이 큽니다.", points: ["고평가", "경쟁 심화"] },
    ...overrides,
  };
}

function mockResponse(content: string) {
  return { choices: [{ message: { content } }] };
}

describe("generateDebate", () => {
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
    const { generateDebate } = await import("./debate");

    await expect(generateDebate(buildNews(5))).rejects.toThrow(/OPENAI_API_KEY/);
  });

  it("throws when there are no news candidates", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { generateDebate } = await import("./debate");

    await expect(generateDebate([])).rejects.toThrow(/No news candidates/);
  });

  it("parses and returns a valid debate on success", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { generateDebate } = await import("./debate");

    createMock.mockResolvedValueOnce(mockResponse(JSON.stringify(buildDebateJson())));

    const result = await generateDebate(buildNews(5));
    expect(result.bull.points).toHaveLength(2);
    expect(result.bear.points).toHaveLength(2);
    expect(result.tags).toEqual(["빅테크", "실적"]);
    expect(createMock).toHaveBeenCalledOnce();
  });

  it("throws when the model returns an empty body", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { generateDebate } = await import("./debate");

    createMock.mockResolvedValueOnce(mockResponse(""));

    await expect(generateDebate(buildNews(5))).rejects.toThrow(/Empty OpenAI response/);
  });

  it("retries when a side has too few points and succeeds on the second attempt", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { generateDebate } = await import("./debate");

    createMock
      .mockResolvedValueOnce(
        mockResponse(
          JSON.stringify(buildDebateJson({ bull: { argument: "약함", points: ["하나뿐"] } })),
        ),
      )
      .mockResolvedValueOnce(mockResponse(JSON.stringify(buildDebateJson())));

    const result = await generateDebate(buildNews(5));
    expect(result.bull.points.length).toBeGreaterThanOrEqual(2);
    expect(createMock).toHaveBeenCalledTimes(2);
  });

  it("fails with a clear message after repeated invalid responses", async () => {
    process.env.OPENAI_API_KEY = "sk-test";
    vi.resetModules();
    const { generateDebate } = await import("./debate");

    createMock.mockResolvedValue(
      mockResponse(JSON.stringify(buildDebateJson({ bear: { argument: "x", points: [] } }))),
    );

    await expect(generateDebate(buildNews(5))).rejects.toThrow(/invalid debate after 3 attempts/);
    expect(createMock).toHaveBeenCalledTimes(3);
  });
});
