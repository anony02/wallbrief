import { randomBytes } from "node:crypto";

import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db, requireDb } from "@/lib/db";
import { subscribers } from "@/lib/db/schema";
import { env, hasDatabase } from "@/lib/env";
import { DEFAULT_SUBSCRIBER_PREFERENCES, preferencesSchema } from "@/lib/preferences";
import { rateLimit } from "@/lib/rate-limit";
import { ConfirmEmail } from "@/emails/confirm-email";

const bodySchema = z.object({
  email: z.string().email("올바른 이메일을 입력해주세요."),
  preferences: preferencesSchema.optional(),
});

function newToken() {
  return randomBytes(32).toString("base64url");
}

async function sendConfirmEmail(email: string, token: string, manageToken: string) {
  if (!env.RESEND_API_KEY || !env.RESEND_FROM_EMAIL) return;
  const siteUrl = env.NEXT_PUBLIC_SITE_URL ?? "https://wallbrief.com";
  const confirmUrl = `${siteUrl}/api/subscribe/confirm?token=${token}`;
  const manageUrl = `${siteUrl}/preferences?token=${manageToken}`;
  const { Resend } = await import("resend");
  const resend = new Resend(env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: env.RESEND_FROM_EMAIL,
    to: email,
    subject: "WallBrief 구독 확인",
    react: ConfirmEmail({ email, confirmUrl, manageUrl }),
  });
  if (error) {
    throw new Error(typeof error === "string" ? error : (error.message ?? "Resend send failed"));
  }
}

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  if (!rateLimit(ip).ok) {
    return NextResponse.json(
      { error: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요." },
      { status: 429 },
    );
  }

  const json = await request.json();
  const parsed = bodySchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid email" },
      { status: 400 },
    );
  }

  const { email, preferences } = parsed.data;
  const resolvedPreferences = preferences ?? DEFAULT_SUBSCRIBER_PREFERENCES;

  if (hasDatabase() && db) {
    const database = requireDb();
    const [existing] = await database
      .select()
      .from(subscribers)
      .where(eq(subscribers.email, email))
      .limit(1);

    if (existing?.status === "active") {
      return NextResponse.json({
        message: "이미 구독 중인 이메일입니다.",
      });
    }

    const token = newToken();
    const manageToken = existing?.manageToken ?? newToken();
    const now = new Date();

    if (existing) {
      await database
        .update(subscribers)
        .set({
          status: "pending",
          confirmationToken: token,
          confirmationSentAt: now,
          confirmedAt: null,
          manageToken,
          preferences: resolvedPreferences,
        })
        .where(eq(subscribers.id, existing.id));
    } else {
      await database.insert(subscribers).values({
        email,
        status: "pending",
        confirmationToken: token,
        confirmationSentAt: now,
        manageToken,
        preferences: resolvedPreferences,
      });
    }

    try {
      await sendConfirmEmail(email, token, manageToken);
    } catch (error) {
      console.error("Failed to send confirmation email", error);
      return NextResponse.json(
        { error: "확인 이메일 발송에 실패했습니다. 잠시 후 다시 시도해주세요." },
        { status: 502 },
      );
    }

    return NextResponse.json({
      message: "확인 이메일을 발송했습니다. 메일함에서 구독 확인 버튼을 눌러주세요.",
    });
  }

  return NextResponse.json({
    message: "구독 요청이 접수되었습니다.",
  });
}
