import { z } from "zod";

import {
  DEFAULT_SUBSCRIBER_PREFERENCES,
  subscriberFrequencyEnum,
  type SubscriberFrequency,
  type SubscriberPreferences,
} from "@/lib/db/schema";

export const PRESET_CATEGORIES = [
  "macro",
  "tech",
  "finance",
  "energy",
  "healthcare",
  "consumer",
  "industrial",
  "crypto",
] as const;

export type PresetCategory = (typeof PRESET_CATEGORIES)[number];

export const FREQUENCY_VALUES = subscriberFrequencyEnum.enumValues;

export const FREQUENCY_LABELS: Record<SubscriberFrequency, string> = {
  daily: "매일",
  weekdays: "평일만",
  weekly: "매주 (월요일)",
};

const MAX_CATEGORIES = 20;
const MAX_CATEGORY_LENGTH = 40;

export const preferencesSchema: z.ZodType<SubscriberPreferences> = z.object({
  categories: z
    .array(z.string().trim().min(1).max(MAX_CATEGORY_LENGTH))
    .max(MAX_CATEGORIES)
    .transform((values) => Array.from(new Set(values.map((v) => v.toLowerCase())))),
  frequency: z.enum(FREQUENCY_VALUES),
});

export { DEFAULT_SUBSCRIBER_PREFERENCES };
export type { SubscriberFrequency, SubscriberPreferences };
