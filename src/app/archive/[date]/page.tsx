import Link from "next/link";
import { notFound } from "next/navigation";

import { HeroPhoto } from "@/components/briefing/hero-photo";
import { HeroSection } from "@/components/briefing/hero-section";
import { NewsList } from "@/components/briefing/news-list";
import { SectorGrid } from "@/components/briefing/sector-grid";
import { SubscribeCta } from "@/components/briefing/subscribe-cta";
import { MarketTicker } from "@/components/layout/market-ticker";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getBriefingByDate } from "@/lib/data/briefings";
import { formatBriefingDate } from "@/lib/format";

export const revalidate = 3600;

const BRIEFING_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

type PageProps = {
  params: Promise<{ date: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { date } = await params;
  if (!BRIEFING_DATE_PATTERN.test(date)) {
    return { title: "브리핑을 찾을 수 없습니다" };
  }

  const data = await getBriefingByDate(date);
  if (!data) return { title: "브리핑을 찾을 수 없습니다" };

  const { briefing } = data;
  const formattedDate = formatBriefingDate(briefing.briefingDate);
  const ogParams = new URLSearchParams({
    title: `${formattedDate} 브리핑`,
    subtitle: briefing.summary,
    category: "ARCHIVE",
    date: formattedDate,
  });
  const ogImage = `/api/og?${ogParams.toString()}`;

  return {
    title: `${formattedDate} 브리핑`,
    description: briefing.summary,
    openGraph: {
      title: `${formattedDate} 브리핑 | WallBrief`,
      description: briefing.summary,
      images: [{ url: ogImage, width: 1200, height: 630, alt: `${formattedDate} 브리핑` }],
    },
    twitter: {
      card: "summary_large_image" as const,
      title: `${formattedDate} 브리핑 | WallBrief`,
      description: briefing.summary,
      images: [ogImage],
    },
  };
}

export default async function ArchiveBriefingPage({ params }: PageProps) {
  const { date } = await params;
  if (!BRIEFING_DATE_PATTERN.test(date)) notFound();

  const data = await getBriefingByDate(date);
  if (!data) notFound();

  const { briefing, articles } = data;

  return (
    <>
      <SiteHeader briefingDate={briefing.briefingDate} active="archive" />
      <MarketTicker indices={briefing.marketSnapshot.indices} />
      <main>
        <div className="mx-auto max-w-7xl px-6 pt-8 lg:px-16">
          <Link href="/archive" className="text-sm text-[#0066FF] hover:underline">
            ← 아카이브로
          </Link>
        </div>
        <HeroSection
          variant="archive"
          briefingDate={briefing.briefingDate}
          summary={briefing.summary}
          tags={briefing.tags}
        />
        <HeroPhoto />
        <NewsList articles={articles} briefingDate={briefing.briefingDate} />
        <SectorGrid sectors={briefing.marketSnapshot.sectors} />
        <SubscribeCta />
      </main>
      <SiteFooter />
    </>
  );
}
