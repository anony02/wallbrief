import { notFound } from "next/navigation";

import { DebateView } from "@/components/debate/debate-view";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getDebateByDate, getDebateCounts } from "@/lib/data/debates";
import { formatBriefingDate } from "@/lib/format";

export const revalidate = 300;

const DEBATE_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

type PageProps = {
  params: Promise<{ date: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { date } = await params;
  if (!DEBATE_DATE_PATTERN.test(date)) {
    return { title: "토론을 찾을 수 없습니다" };
  }

  const debate = await getDebateByDate(date);
  if (!debate) return { title: "토론을 찾을 수 없습니다" };

  return {
    title: `${debate.topic} — Bull vs Bear (${formatBriefingDate(date)})`,
    description: debate.context,
  };
}

export default async function DebateByDatePage({ params }: PageProps) {
  const { date } = await params;
  if (!DEBATE_DATE_PATTERN.test(date)) {
    notFound();
  }

  const debate = await getDebateByDate(date);
  if (!debate) {
    notFound();
  }

  const counts = await getDebateCounts(debate.id);

  return (
    <>
      <SiteHeader active="debate" />
      <main>
        <DebateView
          debate={debate}
          initialCounts={counts}
          votable={false}
          initialVotedSide={null}
        />
      </main>
      <SiteFooter />
    </>
  );
}
