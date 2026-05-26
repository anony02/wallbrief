import { HeroPhoto } from "@/components/briefing/hero-photo";
import { HeroSection } from "@/components/briefing/hero-section";
import { EmptyBriefing } from "@/components/briefing/empty-briefing";
import { NewsList } from "@/components/briefing/news-list";
import { SectorGrid } from "@/components/briefing/sector-grid";
import { SubscribeCta } from "@/components/briefing/subscribe-cta";
import { MarketTicker } from "@/components/layout/market-ticker";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { getLatestBriefing } from "@/lib/data/briefings";

export const revalidate = 3600;

export default async function HomePage() {
  const data = await getLatestBriefing();

  if (!data) {
    return <EmptyBriefing />;
  }

  const { briefing, articles } = data;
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
        <HeroPhoto />
        <NewsList articles={articles} briefingDate={briefing.briefingDate} />
        <SectorGrid sectors={snapshot.sectors} />
        <SubscribeCta />
      </main>
      <SiteFooter />
    </>
  );
}
