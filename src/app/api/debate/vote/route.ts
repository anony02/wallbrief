import { randomBytes } from "node:crypto";

import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";

import { castVote, getDebateCounts, getLatestDebate, isVotable } from "@/lib/data/debates";
import { rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

const VOTER_COOKIE = "wb_voter";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year

const bodySchema = z.object({
  side: z.enum(["bull", "bear"]),
});

function newVoterKey() {
  return randomBytes(16).toString("base64url");
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for") ?? "unknown";
  if (!rateLimit(ip).ok) {
    return NextResponse.json(
      { error: "요청이 너무 많습니다. 잠시 후 다시 시도해주세요." },
      { status: 429 },
    );
  }

  const json = await request.json().catch(() => null);
  const parsed = bodySchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "잘못된 요청입니다." }, { status: 400 });
  }

  const debate = await getLatestDebate();
  if (!debate) {
    return NextResponse.json({ error: "진행 중인 토론이 없습니다." }, { status: 404 });
  }

  if (!isVotable(debate)) {
    return NextResponse.json({ error: "마감된 토론입니다." }, { status: 409 });
  }

  const existingKey = request.cookies.get(VOTER_COOKIE)?.value;
  const voterKey = existingKey ?? newVoterKey();

  const { counted } = await castVote({ debateId: debate.id, side: parsed.data.side, voterKey });

  const counts = await getDebateCounts(debate.id);

  const response = NextResponse.json({
    counts,
    votedSide: parsed.data.side,
    alreadyVoted: !counted,
  });

  if (!existingKey) {
    response.cookies.set(VOTER_COOKIE, voterKey, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: COOKIE_MAX_AGE,
      path: "/",
    });
  }

  return response;
}
