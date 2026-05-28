import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { db, requireDb } from "@/lib/db";
import { subscribers } from "@/lib/db/schema";
import { env, hasDatabase } from "@/lib/env";
import { rateLimit } from "@/lib/rate-limit";
import { WelcomeEmail } from "@/emails/welcome-email";

const bodySchema = z.object({
  email: z.string().email("올바른 이메일을 입력해주세요."),
});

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

  const { email } = parsed.data;

  if (hasDatabase() && db) {
    const database = requireDb();
    const existing = await database
      .select()
      .from(subscribers)
      .where(eq(subscribers.email, email))
      .limit(1);

    if (existing.length === 0) {
      await database.insert(subscribers).values({ email });
    }

    if (env.RESEND_API_KEY && env.RESEND_FROM_EMAIL) {
      const { Resend } = await import("resend");
      const resend = new Resend(env.RESEND_API_KEY);
      const siteUrl = env.NEXT_PUBLIC_SITE_URL ?? "https://wallbrief.com";
      await resend.emails.send({
        from: env.RESEND_FROM_EMAIL,
        to: email,
        subject: "WallBrief 구독을 환영합니다",
        react: WelcomeEmail({ email, siteUrl }),
      });
    }

    return NextResponse.json({
      message: "구독이 완료되었습니다. 내일 아침 첫 브리핑을 보내드릴게요.",
    });
  }

  return NextResponse.json({
    message: "구독 요청이 접수되었습니다.",
  });
}
