import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";

import { requireDb } from "@/lib/db";
import { subscribers } from "@/lib/db/schema";
import { hasDatabase } from "@/lib/env";

// manage_token is a 256-bit secret (randomBytes(32), base64url ~43 chars).
const tokenSchema = z.string().min(20);

async function unsubscribeByToken(token: string): Promise<boolean> {
  const db = requireDb();
  const rows = await db
    .update(subscribers)
    .set({ status: "unsubscribed" })
    .where(eq(subscribers.manageToken, token))
    .returning({ id: subscribers.id });
  return rows.length > 0;
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = tokenSchema.safeParse(searchParams.get("token"));

  if (!parsed.success) {
    return NextResponse.json({ error: "유효하지 않은 링크입니다." }, { status: 400 });
  }

  if (!hasDatabase()) {
    return NextResponse.json({ error: "데이터베이스가 설정되지 않았습니다." }, { status: 503 });
  }

  const ok = await unsubscribeByToken(parsed.data);
  if (!ok) {
    return NextResponse.json({ error: "유효하지 않은 링크입니다." }, { status: 404 });
  }

  return NextResponse.json({ message: "구독이 해지되었습니다." });
}

/**
 * RFC 8058 one-click unsubscribe. Mail clients POST here when the message
 * carries `List-Unsubscribe-Post: List-Unsubscribe=One-Click`. Always returns
 * 200 to avoid leaking token validity to automated scanners.
 */
export async function POST(request: Request) {
  const { searchParams } = new URL(request.url);
  const parsed = tokenSchema.safeParse(searchParams.get("token"));

  if (!parsed.success || !hasDatabase()) {
    return new Response(null, { status: 400 });
  }

  await unsubscribeByToken(parsed.data);
  return new Response(null, { status: 200 });
}
