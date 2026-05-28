import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { requireDb } from "@/lib/db";
import { subscribers } from "@/lib/db/schema";
import { hasDatabase } from "@/lib/env";
import { preferencesSchema } from "@/lib/preferences";

const tokenSchema = z.string().min(20);

function unavailable() {
  return NextResponse.json({ error: "데이터베이스가 설정되지 않았습니다." }, { status: 503 });
}

function tokenInvalid() {
  return NextResponse.json({ error: "유효하지 않은 링크입니다." }, { status: 404 });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const tokenParse = tokenSchema.safeParse(searchParams.get("token"));
  if (!tokenParse.success) return tokenInvalid();
  if (!hasDatabase()) return unavailable();

  const database = requireDb();
  const [row] = await database
    .select({
      email: subscribers.email,
      status: subscribers.status,
      preferences: subscribers.preferences,
    })
    .from(subscribers)
    .where(eq(subscribers.manageToken, tokenParse.data))
    .limit(1);

  if (!row) return tokenInvalid();

  return NextResponse.json({
    email: row.email,
    status: row.status,
    preferences: row.preferences,
  });
}

const patchBodySchema = z.object({
  preferences: preferencesSchema,
});

export async function PATCH(request: Request) {
  const { searchParams } = new URL(request.url);
  const tokenParse = tokenSchema.safeParse(searchParams.get("token"));
  if (!tokenParse.success) return tokenInvalid();
  if (!hasDatabase()) return unavailable();

  const json = await request.json().catch(() => null);
  const parsed = patchBodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid preferences" },
      { status: 400 },
    );
  }

  const database = requireDb();
  const result = await database
    .update(subscribers)
    .set({ preferences: parsed.data.preferences })
    .where(eq(subscribers.manageToken, tokenParse.data))
    .returning({ id: subscribers.id });

  if (result.length === 0) return tokenInvalid();

  return NextResponse.json({
    message: "환경설정이 저장되었습니다.",
    preferences: parsed.data.preferences,
  });
}
