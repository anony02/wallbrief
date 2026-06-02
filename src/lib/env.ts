import { z } from "zod";

import { createLogger } from "./logger";

const log = createLogger("env");

const serverSchema = z.object({
  DATABASE_URL: z.url().optional(),
  OPENAI_API_KEY: z.string().min(1).optional(),
  FINNHUB_API_KEY: z.string().min(1).optional(),
  RESEND_API_KEY: z.string().min(1).optional(),
  RESEND_FROM_EMAIL: z.email().optional(),
  CRON_SECRET: z.string().min(1).optional(),
  ADMIN_TOKEN: z.string().min(1).optional(),
});

const clientSchema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().optional(),
});

const serverResult = serverSchema.safeParse({
  DATABASE_URL: process.env.DATABASE_URL,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  FINNHUB_API_KEY: process.env.FINNHUB_API_KEY,
  RESEND_API_KEY: process.env.RESEND_API_KEY,
  RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
  CRON_SECRET: process.env.CRON_SECRET,
  ADMIN_TOKEN: process.env.ADMIN_TOKEN,
});

const clientResult = clientSchema.safeParse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});

if (!serverResult.success) {
  log.warn("invalid server env vars", {
    fieldErrors: serverResult.error.flatten().fieldErrors,
  });
}
if (!clientResult.success) {
  log.warn("invalid client env vars", {
    fieldErrors: clientResult.error.flatten().fieldErrors,
  });
}

export const env = {
  ...(serverResult.success ? serverResult.data : serverSchema.parse({})),
  ...(clientResult.success ? clientResult.data : clientSchema.parse({})),
};

export function hasDatabase() {
  return Boolean(env.DATABASE_URL);
}
