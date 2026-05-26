import Image from "next/image";

import { HeroSection } from "@/components/briefing/hero-section";
import { NewsList } from "@/components/briefing/news-list";
import { SectorGrid } from "@/components/briefing/sector-grid";
import { SubscribeCta } from "@/components/briefing/subscribe-cta";
import { MarketTicker } from "@/components/layout/market-ticker";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getLatestBriefing } from "@/lib/data/briefings";

export const revalidate = 3600;

export default async function HomePage() {
  const { briefing, articles } = await getLatestBriefing();
  const snapshot = briefing.marketSnapshot;

  return (
    <>
      <SiteHeader briefingDate={briefing.briefingDate} active="home" />
      <MarketTicker indices={snapshot.indices} />
      <main>
        <HeroSection
          briefingDate={briefing.briefingDate}
          summary={briefing.summary}
          tags={briefing.tags}
        />
        <section className="relative mx-auto max-w-7xl px-6 lg:px-16">
          <div className="relative h-72 overflow-hidden rounded-md sm:h-80">
            <Image
              src="https://images.unsplash.com/photo-1611974789855-9c9a068a09de?w=1600&q=80"
              alt="뉴욕 증권거래소"
              fill
              className="object-cover"
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
            />
            <div className="absolute bottom-8 left-6 max-w-md rounded-md bg-card p-6 shadow-lg ring-1 ring-border sm:left-10">
              <p className="font-mono text-[9px] tracking-widest text-muted-foreground">
                FIG. 01 — MARKET CONTEXT
              </p>
              <p className="mt-2 font-serif text-xl font-semibold leading-snug">
                S&P 500, 3개월 최고가
                <br />
                기록 — 기술주 주도
              </p>
              <p className="mt-2 text-sm text-muted-foreground">
                지난 4주간 +4.2% 상승. Magnificent 7이 전체 상승의 62% 기여.
              </p>
            </div>
          </div>
        </section>
        <NewsList articles={articles} briefingDate={briefing.briefingDate} />
        <SectorGrid sectors={snapshot.sectors} />
        <SubscribeCta />
      </main>
      <SiteFooter />
    </>
  );
}
