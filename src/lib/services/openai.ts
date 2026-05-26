import OpenAI from "openai";
import { z } from "zod";

import { BRIEFING_ARTICLE_COUNT } from "@/lib/briefing-config";
import { env } from "@/lib/env";
import type { MarketNewsItem } from "@/lib/services/finnhub";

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

export async function summarizeNews(
  candidates: MarketNewsItem[],
): Promise<GeneratedBriefing> {
  if (!env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  if (candidates.length < BRIEFING_ARTICLE_COUNT) {
    throw new Error(
      `Not enough news in window (${candidates.length}); need at least ${BRIEFING_ARTICLE_COUNT}`,
    );
  }

  const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

  const prompt = `You are a financial editor for Korean investors. Given US market news headlines from the past briefing window, produce a daily briefing in Korean.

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

The articles array must contain exactly ${BRIEFING_ARTICLE_COUNT} items.

News input (${candidates.length} candidates):
${JSON.stringify(formatNewsForPrompt(candidates), null, 2)}`;

  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "Respond with valid JSON only. No markdown fences.",
      },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error("Empty OpenAI response");

  const parsed = briefingSchema.parse(JSON.parse(content));
  return parsed;
}
