import Link from "next/link";
import { redirect } from "next/navigation";

import { ArchiveList } from "@/components/archive/archive-list";
import { ArchivePagination } from "@/components/archive/archive-pagination";
import { ArchiveToolbar } from "@/components/archive/archive-toolbar";
import { EmptyBriefing } from "@/components/briefing/empty-briefing";
import { MarketTicker } from "@/components/layout/market-ticker";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import {
  archiveFilterToQuery,
  ARCHIVE_PAGE_SIZE,
  parseArchiveFilter,
  parseArchivePage,
  type ArchiveQuery,
} from "@/lib/archive";
import { getBriefingByDate, getLatestBriefing, listFilteredArchive } from "@/lib/data/briefings";

const ARCHIVE_DESCRIPTION =
  "지난 WallBrief 브리핑을 날짜별로 확인하세요. 매일 오전 7시(KST)에 업데이트됩니다.";
const ARCHIVE_OG = `/api/og?${new URLSearchParams({
  title: "브리핑 아카이브",
  subtitle: ARCHIVE_DESCRIPTION,
  category: "ARCHIVE",
}).toString()}`;

export const metadata = {
  title: "브리핑 아카이브",
  description: ARCHIVE_DESCRIPTION,
  openGraph: {
    title: "브리핑 아카이브 | WallBrief",
    description: ARCHIVE_DESCRIPTION,
    images: [{ url: ARCHIVE_OG, width: 1200, height: 630, alt: "브리핑 아카이브" }],
  },
  twitter: {
    card: "summary_large_image" as const,
    title: "브리핑 아카이브 | WallBrief",
    description: ARCHIVE_DESCRIPTION,
    images: [ARCHIVE_OG],
  },
};

type PageProps = {
  searchParams: Promise<{
    date?: string;
    filter?: string;
    q?: string;
    page?: string;
  }>;
};

export default async function ArchivePage({ searchParams }: PageProps) {
  const params = await searchParams;

  if (params.date && /^\d{4}-\d{2}-\d{2}$/.test(params.date)) {
    redirect(`/archive/${params.date}`);
  }

  const query: ArchiveQuery = {
    filter: parseArchiveFilter(params.filter),
    q: params.q ?? "",
    page: parseArchivePage(params.page),
  };

  const { year, category } = archiveFilterToQuery(query.filter);

  const [latest, filteredPage] = await Promise.all([
    getLatestBriefing(),
    listFilteredArchive({
      year,
      category,
      q: query.q,
      page: query.page,
      pageSize: ARCHIVE_PAGE_SIZE,
    }),
  ]);

  const isUnfiltered = !year && !category && !query.q.trim();
  if (filteredPage.totalItems === 0 && isUnfiltered && !latest) {
    return (
      <EmptyBriefing
        title="아카이브가 비어 있습니다"
        description="생성된 브리핑이 없습니다. 브리핑이 쌓이면 날짜별로 이곳에서 확인할 수 있습니다."
      />
    );
  }

  const today = latest?.briefing.briefingDate ?? filteredPage.items[0]?.briefingDate ?? "";

  const tickerSource =
    latest ??
    (filteredPage.items[0] ? await getBriefingByDate(filteredPage.items[0].briefingDate) : null);

  const { items, page, totalPages, totalItems } = filteredPage;

  return (
    <>
      <SiteHeader active="archive" />
      {tickerSource && <MarketTicker indices={tickerSource.briefing.marketSnapshot.indices} />}
      <main className="mx-auto max-w-7xl px-6 py-16 lg:px-16">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#0066FF]">ARCHIVE</p>
        <h1 className="mt-4 font-serif text-5xl font-semibold">브리핑 아카이브</h1>
        <p className="text-muted-foreground mt-4 max-w-2xl">
          지난 브리핑을 날짜별로 확인하세요. 매일 오전 7시(KST)에 업데이트됩니다.
        </p>

        <ArchiveToolbar query={{ ...query, page }} />

        {items.length === 0 ? (
          <div className="border-border bg-muted/20 mt-12 rounded-md border px-6 py-12 text-center">
            <p className="font-serif text-xl font-semibold">조건에 맞는 브리핑이 없습니다</p>
            <p className="text-muted-foreground mt-2 text-sm">
              다른 필터를 선택하거나 검색어를 바꿔 보세요.
            </p>
            <Link
              href="/archive"
              className="mt-6 inline-block text-sm text-[#0066FF] hover:underline"
            >
              필터 초기화
            </Link>
          </div>
        ) : (
          <>
            <p className="text-muted-foreground mt-6 text-sm">
              총 {totalItems}건 · {page}/{totalPages}페이지
            </p>
            <ArchiveList items={items} today={today} />
            <ArchivePagination query={{ ...query, page }} page={page} totalPages={totalPages} />
          </>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
