import { and, desc, eq, ne, sql } from "drizzle-orm";

import { todayKst } from "@/lib/date";
import { db } from "@/lib/db";
import { debateVotes, debates, type Debate, type DebateSide } from "@/lib/db/schema";
import { hasDatabase } from "@/lib/env";

export type VoteCounts = { bull: number; bear: number };

export type DebateListItem = {
  debateDate: string;
  topic: string;
  tags: string[];
};

const EMPTY_COUNTS: VoteCounts = { bull: 0, bear: 0 };

function rowsToCounts(rows: { side: DebateSide; value: number }[]): VoteCounts {
  const counts = { ...EMPTY_COUNTS };
  for (const row of rows) {
    counts[row.side] = row.value;
  }
  return counts;
}

export function isVotable(debate: Pick<Debate, "debateDate">): boolean {
  return debate.debateDate === todayKst();
}

export async function getLatestDebate(): Promise<Debate | null> {
  if (!hasDatabase() || !db) return null;

  const [debate] = await db.select().from(debates).orderBy(desc(debates.debateDate)).limit(1);

  return debate ?? null;
}

export async function getDebateByDate(date: string): Promise<Debate | null> {
  if (!hasDatabase() || !db) return null;

  const [debate] = await db.select().from(debates).where(eq(debates.debateDate, date)).limit(1);

  return debate ?? null;
}

export async function listPastDebates(limit = 10): Promise<DebateListItem[]> {
  if (!hasDatabase() || !db) return [];

  const [latest] = await db
    .select({ debateDate: debates.debateDate })
    .from(debates)
    .orderBy(desc(debates.debateDate))
    .limit(1);

  if (!latest) return [];

  const rows = await db
    .select({ debateDate: debates.debateDate, topic: debates.topic, tags: debates.tags })
    .from(debates)
    .where(ne(debates.debateDate, latest.debateDate))
    .orderBy(desc(debates.debateDate))
    .limit(limit);

  return rows;
}

export async function getDebateCounts(debateId: string): Promise<VoteCounts> {
  if (!hasDatabase() || !db) return { ...EMPTY_COUNTS };

  const rows = await db
    .select({ side: debateVotes.side, value: sql<number>`count(*)::int` })
    .from(debateVotes)
    .where(eq(debateVotes.debateId, debateId))
    .groupBy(debateVotes.side);

  return rowsToCounts(rows);
}

export async function getVoterSide(debateId: string, voterKey: string): Promise<DebateSide | null> {
  if (!hasDatabase() || !db) return null;

  const [row] = await db
    .select({ side: debateVotes.side })
    .from(debateVotes)
    .where(and(eq(debateVotes.debateId, debateId), eq(debateVotes.voterKey, voterKey)))
    .limit(1);

  return row?.side ?? null;
}

/**
 * Record a vote. The unique (debateId, voterKey) index makes this idempotent:
 * a repeat vote is dropped via `onConflictDoNothing`. Returns whether this call
 * actually counted a new vote.
 */
export async function castVote(input: {
  debateId: string;
  side: DebateSide;
  voterKey: string;
}): Promise<{ counted: boolean }> {
  if (!hasDatabase() || !db) return { counted: false };

  const inserted = await db
    .insert(debateVotes)
    .values({ debateId: input.debateId, side: input.side, voterKey: input.voterKey })
    .onConflictDoNothing({ target: [debateVotes.debateId, debateVotes.voterKey] })
    .returning({ id: debateVotes.id });

  return { counted: inserted.length > 0 };
}
