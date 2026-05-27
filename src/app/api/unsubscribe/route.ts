import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { requireDb } from "@/lib/db";
import { subscribers } from "@/lib/db/schema";
import { hasDatabase } from "@/lib/env";

const querySchema = z.object({
  email: z.string().email(),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = querySchema.safeParse({ email: searchParams.get("email") });

  if (!parsed.success) {
    return NextResponse.json({ error: "올바른 이메일을 입력해주세요." }, { status: 400 });
  }

  if (!hasDatabase()) {
    return NextResponse.json({ error: "데이터베이스가 설정되지 않았습니다." }, { status: 503 });
  }

  const database = requireDb();
  const { email } = parsed.data;

  const [existing] = await database
    .select()
    .from(subscribers)
    .where(eq(subscribers.email, email))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ error: "등록되지 않은 이메일입니다." }, { status: 404 });
  }

  await database
    .update(subscribers)
    .set({ status: "unsubscribed" })
    .where(eq(subscribers.email, email));

  return NextResponse.json({
    message: "구독이 해지되었습니다.",
  });
}
