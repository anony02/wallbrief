import { NextResponse } from "next/server";

import { ADMIN_COOKIE_NAME, isAdminEnabled, verifyAdminToken } from "@/lib/admin-auth";
import { env } from "@/lib/env";

export const runtime = "nodejs";

const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8;

export async function POST(request: Request) {
  if (!isAdminEnabled()) {
    return NextResponse.json({ error: "관리자 기능이 비활성화되어 있습니다." }, { status: 503 });
  }

  const form = await request.formData();
  const token = form.get("token");
  const next = form.get("next");

  if (typeof token !== "string" || !verifyAdminToken(token)) {
    const target = new URL("/admin/login?error=invalid", request.url);
    return NextResponse.redirect(target, { status: 303 });
  }

  const redirectPath = typeof next === "string" && next.startsWith("/admin") ? next : "/admin";
  const response = NextResponse.redirect(new URL(redirectPath, request.url), { status: 303 });

  response.cookies.set({
    name: ADMIN_COOKIE_NAME,
    value: env.ADMIN_TOKEN ?? "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });

  return response;
}
