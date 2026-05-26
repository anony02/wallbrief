import { db } from "@/lib/db";
import { hasDatabase } from "@/lib/env";

function isMissingSchemaError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const cause = "cause" in error ? error.cause : error;
  if (!cause || typeof cause !== "object") return false;
  return "code" in cause && cause.code === "42P01";
}

export function canUseDatabase(): boolean {
  return hasDatabase() && Boolean(db);
}

/**
 * Runs a DB query; falls back when the schema is missing or the query fails.
 */
export async function withDbFallback<T>(
  query: () => Promise<T>,
  fallback: T,
): Promise<T> {
  if (!canUseDatabase() || !db) {
    return fallback;
  }

  try {
    return await query();
  } catch (error) {
    if (isMissingSchemaError(error)) {
      console.warn(
        "[wallbrief] DB tables not found. Run: npm run db:push — using mock data.",
      );
    } else if (process.env.NODE_ENV === "development") {
      console.warn("[wallbrief] DB query failed, using mock data:", error);
    }
    return fallback;
  }
}
