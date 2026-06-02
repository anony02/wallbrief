import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db, requireDb } from "@/lib/db";
import { subscribers } from "@/lib/db/schema";
import { hasDatabase } from "@/lib/env";

type Status = "success" | "already" | "invalid" | "unavailable";

function redirect(request: Request, status: Status) {
  const url = new URL("/subscribe/confirmed", request.url);
  url.searchParams.set("status", status);
  return NextResponse.redirect(url);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const token = searchParams.get("token");

  if (!token) {
    return redirect(request, "invalid");
  }

  if (!hasDatabase() || !db) {
    return redirect(request, "unavailable");
  }

  const database = requireDb();
  const [row] = await database
    .select()
    .from(subscribers)
    .where(eq(subscribers.confirmationToken, token))
    .limit(1);

  if (!row) {
    return redirect(request, "invalid");
  }

  if (row.status === "active") {
    return redirect(request, "already");
  }

  await database
    .update(subscribers)
    .set({
      status: "active",
      confirmedAt: new Date(),
      confirmationToken: null,
    })
    .where(eq(subscribers.id, row.id));

  return redirect(request, "success");
}
