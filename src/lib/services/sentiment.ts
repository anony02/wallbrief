import OpenAI from "openai";
import { z } from "zod";

import { env } from "@/lib/env";
import { createLogger } from "@/lib/logger";
import type { MarketNewsItem } from "@/lib/services/finnhub";

const log = createLogger("sentiment");
const MAX_SENTIMENT_ATTEMPTS = 3;

const sentimentSchema = z.object({
  score: z.number().min(0).max(100),
  summary: z.string(),
  drivers: z.array(z.string()).min(1).max(5),
});

export type GeneratedSentiment = z.infer<typeof sentimentSchema>;

function formatNewsForPrompt(items: MarketNewsItem[]) {
  return items.map((item) => ({
    headline: item.headline,
    summary: item.summary,
    source: item.source,
    publishedAt: new Date(item.datetime * 1000).toISOString(),
  }));
}

function buildPrompt(candidates: MarketNewsItem[], retryNote?: string): string {
  const retrySection = retryNote ? `\n\n${retryNote}\n` : "";

  return `You are a market strategist scoring overall US market sentiment for Korean investors on the standard Fear & Greed scale. Read the news headlines below and assign a single sentiment score from 0 to 100.

Scale:
- 0 = 극도의 공포 (panic, broad selloff, crisis tone)
- 50 = 중립 (mixed/balanced signals)
- 100 = 극도의 탐욕 (euphoria, broad rally, risk-on)
Weigh macro/Fed, megacap earnings, and broad risk tone more heavily than single-stock noise.

Rules:
- Base the score ONLY on the input headlines; do not invent events.
- Return an integer score (no decimals).
- "summary" is a 1-2 sentence Korean explanation of why the market feels this way today.
- "drivers" are 1-5 short Korean bullets naming the headlines/themes that moved the score most.

Return JSON only with this shape:
{
  "score": 0 to 100 integer,
  "summary": "1-2 sentence Korean rationale",
  "drivers": ["핵심 동인 bullet", ...]
}

News input (${candidates.length} headlines):
${JSON.stringify(formatNewsForPrompt(candidates), null, 2)}${retrySection}`;
}

async function requestSentimentJson(openai: OpenAI, prompt: string): Promise<string> {
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.2,
    messages: [
      {
        role: "system",
        content:
          "Respond with valid JSON only. No markdown fences. Provide an integer score from 0 to 100, a Korean summary, and 1-5 Korean driver bullets.",
      },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error("Empty OpenAI response");
  return content;
}

export async function scoreSentiment(candidates: MarketNewsItem[]): Promise<GeneratedSentiment> {
  if (!env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  if (candidates.length === 0) {
    throw new Error("No news candidates to score sentiment from");
  }

  const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  let retryNote: string | undefined;

  for (let attempt = 1; attempt <= MAX_SENTIMENT_ATTEMPTS; attempt++) {
    const content = await requestSentimentJson(openai, buildPrompt(candidates, retryNote));

    const parsed = sentimentSchema.safeParse(JSON.parse(content));
    if (parsed.success) {
      return { ...parsed.data, score: Math.round(parsed.data.score) };
    }

    log.warn("sentiment schema validation failed", {
      attempt,
      issues: parsed.error.issues.map((issue) => issue.message),
    });

    if (attempt === MAX_SENTIMENT_ATTEMPTS) {
      throw new Error(`OpenAI returned invalid sentiment after ${MAX_SENTIMENT_ATTEMPTS} attempts`);
    }

    retryNote =
      "CORRECTION: Your last JSON did not match the required schema. Regenerate the full JSON with an integer score between -100 and 100, a summary string, and a drivers array of 1-5 bullets.";
  }

  throw new Error("OpenAI sentiment scoring failed");
}
