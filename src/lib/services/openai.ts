import OpenAI from "openai";
import { z } from "zod";

import { BRIEFING_ARTICLE_COUNT } from "@/lib/briefing-config";
import { env } from "@/lib/env";
import { createLogger } from "@/lib/logger";
import type { MarketNewsItem } from "@/lib/services/finnhub";

const log = createLogger("openai");
const MAX_SUMMARIZE_ATTEMPTS = 3;

const briefingSchema = z.object({
  summary: z.string(),
  tags: z.array(z.string()).max(6),
  articles: z
    .array(
      z.object({
        category: z.string(),
        title: z.string(),
        excerpt: z.string(),
        body: z.string(),
        sentiment: z.enum(["positive", "neutral", "negative"]),
        keyTakeaways: z.array(z.string()).optional(),
      }),
    )
    .length(BRIEFING_ARTICLE_COUNT),
});

export type GeneratedBriefing = z.infer<typeof briefingSchema>;

function formatNewsForPrompt(items: MarketNewsItem[]) {
  return items.map((item) => ({
    headline: item.headline,
    summary: item.summary,
    source: item.source,
    publishedAt: new Date(item.datetime * 1000).toISOString(),
  }));
}

function countArticlesInRawJson(content: string): number | undefined {
  try {
    const raw = JSON.parse(content) as { articles?: unknown };
    return Array.isArray(raw.articles) ? raw.articles.length : undefined;
  } catch {
    return undefined;
  }
}

function buildPrompt(candidates: MarketNewsItem[], retryNote?: string): string {
  const retrySection = retryNote ? `\n\n${retryNote}\n` : "";

  return `You are a financial editor for Korean investors. Given US market news headlines from the past briefing window, produce a daily briefing in Korean.

Selection rules:
- Pick exactly ${BRIEFING_ARTICLE_COUNT} distinct stories with the highest impact for Korean investors tracking US markets.
- Prefer diversity: macro/Fed, earnings, policy, geopolitics, sectors — avoid duplicate angles on the same event.
- Base each story on the input headlines; do not invent events.

Return JSON only with this shape:
{
  "summary": "2-3 sentence market overview in Korean",
  "tags": ["매크로", "실적", ...],
  "articles": [
    {
      "category": "연준|실적|매크로|정책|섹터",
      "title": "headline in Korean",
      "excerpt": "one line summary",
      "body": "2-3 paragraphs in Korean",
      "sentiment": "positive|neutral|negative",
      "keyTakeaways": ["bullet", ...]
    }
  ]
}

CRITICAL: The articles array MUST contain exactly ${BRIEFING_ARTICLE_COUNT} objects — not ${BRIEFING_ARTICLE_COUNT - 1}, not ${BRIEFING_ARTICLE_COUNT + 1}. Count before responding.

News input (${candidates.length} candidates):
${JSON.stringify(formatNewsForPrompt(candidates), null, 2)}${retrySection}`;
}

async function requestBriefingJson(openai: OpenAI, prompt: string): Promise<string> {
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content: `Respond with valid JSON only. No markdown fences. The articles array must have exactly ${BRIEFING_ARTICLE_COUNT} items.`,
      },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error("Empty OpenAI response");
  return content;
}

export async function summarizeNews(candidates: MarketNewsItem[]): Promise<GeneratedBriefing> {
  if (!env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  if (candidates.length < BRIEFING_ARTICLE_COUNT) {
    throw new Error(
      `Not enough news in window (${candidates.length}); need at least ${BRIEFING_ARTICLE_COUNT}`,
    );
  }

  const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  let retryNote: string | undefined;

  for (let attempt = 1; attempt <= MAX_SUMMARIZE_ATTEMPTS; attempt++) {
    const content = await requestBriefingJson(openai, buildPrompt(candidates, retryNote));

    const parsed = briefingSchema.safeParse(JSON.parse(content));
    if (parsed.success) {
      return parsed.data;
    }

    const articleCount = countArticlesInRawJson(content);
    log.warn("briefing schema validation failed", {
      attempt,
      articleCount,
      issues: parsed.error.issues.map((issue) => issue.message),
    });

    if (attempt === MAX_SUMMARIZE_ATTEMPTS) {
      throw new Error(
        `OpenAI returned invalid briefing after ${MAX_SUMMARIZE_ATTEMPTS} attempts` +
          (articleCount !== undefined
            ? ` (last articles count: ${articleCount}, expected ${BRIEFING_ARTICLE_COUNT})`
            : ""),
      );
    }

    retryNote =
      articleCount !== undefined
        ? `CORRECTION: Your last JSON had ${articleCount} items in "articles". Regenerate the full JSON with exactly ${BRIEFING_ARTICLE_COUNT} articles.`
        : `CORRECTION: Your last JSON did not match the schema. Regenerate with exactly ${BRIEFING_ARTICLE_COUNT} articles.`;
  }

  throw new Error("OpenAI briefing generation failed");
}
