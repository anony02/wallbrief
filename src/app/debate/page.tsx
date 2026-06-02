import Link from "next/link";
import { cookies } from "next/headers";

import { DebateView } from "@/components/debate/debate-view";
import { EmptyDebate } from "@/components/debate/empty-debate";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import {
  getDebateCounts,
  getLatestDebate,
  getVoterSide,
  isVotable,
  listPastDebates,
} from "@/lib/data/debates";
import { formatBriefingDate } from "@/lib/format";

export const metadata = {
  title: "Bull vs Bear 데일리 토론",
  description: "매일 핫이슈 1개에 대해 AI가 낙관·비관 양측 논거를 정리하고, 독자가 투표합니다.",
};

// Depends on the per-reader voter cookie, so render dynamically.
export const dynamic = "force-dynamic";

export default async function DebatePage() {
  const debate = await getLatestDebate();

  if (!debate) {
    return <EmptyDebate />;
  }

  const votable = isVotable(debate);
  const voterKey = (await cookies()).get("wb_voter")?.value;

  const [counts, votedSide, past] = await Promise.all([
    getDebateCounts(debate.id),
    voterKey ? getVoterSide(debate.id, voterKey) : Promise.resolve(null),
    listPastDebates(8),
  ]);

  return (
    <>
      <SiteHeader active="debate" />
      <main>
        <DebateView
          debate={debate}
          initialCounts={counts}
          votable={votable}
          initialVotedSide={votedSide}
        />

        {past.length > 0 && (
          <section className="mx-auto max-w-7xl px-6 pb-20 lg:px-16">
            <h2 className="text-muted-foreground font-mono text-[10px] tracking-[0.2em]">
              지난 토론
            </h2>
            <ul className="divide-border border-border mt-4 divide-y border-t">
              {past.map((item) => (
                <li key={item.debateDate}>
                  <Link
                    href={`/debate/${item.debateDate}`}
                    className="group hover:bg-muted/40 flex items-center gap-6 py-5 transition-colors"
                  >
                    <span className="text-muted-foreground/60 w-24 shrink-0 font-mono text-xs">
                      {formatBriefingDate(item.debateDate)}
                    </span>
                    <span className="text-foreground min-w-0 flex-1 truncate font-serif text-lg group-hover:text-[#0066FF]">
                      {item.topic}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
