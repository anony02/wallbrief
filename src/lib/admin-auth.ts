import { timingSafeEqual } from "node:crypto";

import { cookies } from "next/headers";

import { env } from "@/lib/env";

export const ADMIN_COOKIE_NAME = "wb_admin";

export function isAdminEnabled(): boolean {
  return Boolean(env.ADMIN_TOKEN);
}

function safeEqual(a: string, b: string): boolean {
  const aBuf = Buffer.from(a);
  const bBuf = Buffer.from(b);
  if (aBuf.length !== bBuf.length) return false;
  return timingSafeEqual(aBuf, bBuf);
}

export function verifyAdminToken(candidate: string | undefined): boolean {
  if (!env.ADMIN_TOKEN || !candidate) return false;
  return safeEqual(candidate, env.ADMIN_TOKEN);
}

export async function isAdminSession(): Promise<boolean> {
  const store = await cookies();
  const value = store.get(ADMIN_COOKIE_NAME)?.value;
  return verifyAdminToken(value);
}
