import OpenAI from "openai";
import { z } from "zod";

import { env } from "@/lib/env";
import { createLogger } from "@/lib/logger";
import type { MarketNewsItem } from "@/lib/services/finnhub";

const log = createLogger("debate");
const MAX_DEBATE_ATTEMPTS = 3;

const sideSchema = z.object({
  argument: z.string(),
  points: z.array(z.string()).min(2).max(5),
});

const debateSchema = z.object({
  topic: z.string(),
  context: z.string(),
  tags: z.array(z.string()).max(6),
  bull: sideSchema,
  bear: sideSchema,
});

export type GeneratedDebate = z.infer<typeof debateSchema>;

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

  return `You are a financial editor running a daily "Bull vs Bear" debate for Korean investors tracking US markets. From the news headlines below, pick the SINGLE most debatable hot issue — one where reasonable investors genuinely disagree on the outlook — and write balanced arguments for both sides in Korean.

Rules:
- Choose exactly one issue. Prefer the most contested, high-impact story (Fed path, a megacap's outlook, a policy shift, a sector swing) over consensus news.
- "bull" argues the optimistic case, "bear" the pessimistic case. Make both sides genuinely persuasive and roughly balanced — do not strawman either.
- Base everything on the input headlines; do not invent events or numbers.
- Keep it concrete and useful for a retail investor deciding what to do.

Return JSON only with this shape:
{
  "topic": "the hot issue as a short Korean headline",
  "context": "2-3 sentence Korean background on why this is debated right now",
  "tags": ["매크로", "실적", ...],
  "bull": {
    "argument": "1-2 paragraph optimistic case in Korean",
    "points": ["핵심 논거 bullet", ...]
  },
  "bear": {
    "argument": "1-2 paragraph pessimistic case in Korean",
    "points": ["핵심 논거 bullet", ...]
  }
}

Each "points" array must have 2-5 short bullets.

News input (${candidates.length} candidates):
${JSON.stringify(formatNewsForPrompt(candidates), null, 2)}${retrySection}`;
}

async function requestDebateJson(openai: OpenAI, prompt: string): Promise<string> {
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    temperature: 0.4,
    messages: [
      {
        role: "system",
        content:
          "Respond with valid JSON only. No markdown fences. Provide a balanced bull and bear case, each with 2-5 bullet points.",
      },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
  });

  const content = completion.choices[0]?.message?.content;
  if (!content) throw new Error("Empty OpenAI response");
  return content;
}

export async function generateDebate(candidates: MarketNewsItem[]): Promise<GeneratedDebate> {
  if (!env.OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is not configured");
  }

  if (candidates.length === 0) {
    throw new Error("No news candidates to build a debate from");
  }

  const openai = new OpenAI({ apiKey: env.OPENAI_API_KEY });
  let retryNote: string | undefined;

  for (let attempt = 1; attempt <= MAX_DEBATE_ATTEMPTS; attempt++) {
    const content = await requestDebateJson(openai, buildPrompt(candidates, retryNote));

    const parsed = debateSchema.safeParse(JSON.parse(content));
    if (parsed.success) {
      return parsed.data;
    }

    log.warn("debate schema validation failed", {
      attempt,
      issues: parsed.error.issues.map((issue) => issue.message),
    });

    if (attempt === MAX_DEBATE_ATTEMPTS) {
      throw new Error(`OpenAI returned invalid debate after ${MAX_DEBATE_ATTEMPTS} attempts`);
    }

    retryNote =
      "CORRECTION: Your last JSON did not match the required schema. Regenerate the full JSON with topic, context, tags, and a bull/bear object that each contain an argument string and a points array of 2-5 bullets.";
  }

  throw new Error("OpenAI debate generation failed");
}
