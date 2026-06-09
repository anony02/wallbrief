import { HeroPhoto } from "@/components/briefing/hero-photo";
import { HeroSection } from "@/components/briefing/hero-section";
import { EmptyBriefing } from "@/components/briefing/empty-briefing";
import { NewsList } from "@/components/briefing/news-list";
import { SectorGridLive } from "@/components/briefing/sector-grid-live";
import { SentimentSection } from "@/components/briefing/sentiment-section";
import { SubscribeCta } from "@/components/briefing/subscribe-cta";
import { MarketTickerLive } from "@/components/layout/market-ticker-live";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { MarketSnapshotProvider } from "@/components/providers/market-snapshot-provider";
import { getLatestBriefing } from "@/lib/data/briefings";
import { getLatestSentiment, getSentimentTrend } from "@/lib/data/sentiment";

export const revalidate = 3600;

export default async function HomePage() {
  const [data, sentiment, sentimentTrend] = await Promise.all([
    getLatestBriefing(),
    getLatestSentiment(),
    getSentimentTrend(30),
  ]);

  if (!data) {
    return <EmptyBriefing />;
  }

  const { briefing, articles } = data;

  return (
    <MarketSnapshotProvider initial={briefing.marketSnapshot}>
      <SiteHeader briefingDate={briefing.briefingDate} active="home" />
      <MarketTickerLive />
      <main>
        <HeroSection
          briefingDate={briefing.briefingDate}
          summary={briefing.summary}
          tags={briefing.tags}
        />
        <HeroPhoto />
        {sentiment && <SentimentSection sentiment={sentiment} trend={sentimentTrend} />}
        <NewsList articles={articles} briefingDate={briefing.briefingDate} />
        <SectorGridLive />
        <SubscribeCta />
      </main>
      <SiteFooter />
    </MarketSnapshotProvider>
  );
}
