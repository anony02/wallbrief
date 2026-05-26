import OpenAI from "openai";
import { z } from "zod";

import { env } from "@/lib/env";

const briefingSchema = z.object({
  summary: z.string(),
  tags: z.array(z.string()).max(6),
  articles: z.array(
    z.object({
      category: z.string(),
      title: z.string(),
      excerpt: z.string(),
      body: z.string(),
      sentiment: z.enum(["positive", "neutral", "negative"]),
      keyTakeaways: z.array(z.string()).optional(),
    }),
  ),
});

export type GeneratedBriefing = z.infer<typeof briefingSchema>;

export async function summarizeNews(
  headlines: Array<{ headline: string; summary: string }>,
): Promise<GeneratedBriefing> {
  if (!env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });

  const prompt = `You are a financial editor for Korean investors. Given US market news headlines, produce a daily briefing in Korean.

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

Pick exactly 5 most important stories. News input:
${JSON.stringify(headlines.slice(0, 15), null, 2)}`;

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
