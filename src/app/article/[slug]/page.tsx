import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MarketTicker } from "@/components/layout/market-ticker";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import { getArticleBySlug } from "@/lib/data/briefings";
import { formatBriefingDate, sentimentColor, sentimentLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

const CATEGORY_IMAGES: Record<string, string> = {
  연준: "https://images.unsplash.com/photo-1611324286379-73e4ef5e76d4?w=1200&q=80",
  실적: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?w=1200&q=80",
  매크로: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=1200&q=80",
  정책: "https://images.unsplash.com/photo-1523292562811-8fa7962a78c8?w=1200&q=80",
  섹터: "https://images.unsplash.com/photo-1642790106117-e829e14a795f?w=1200&q=80",
};

const DEFAULT_IMAGE = "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80";

function getCategoryImage(category: string): string {
  return CATEGORY_IMAGES[category] ?? DEFAULT_IMAGE;
}

export const dynamic = "force-dynamic";

type PageProps = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const data = await getArticleBySlug(slug);
  if (!data) return { title: "기사를 찾을 수 없습니다" };
  return {
    title: data.article.title,
    description: data.article.excerpt,
  };
}

export default async function ArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const data = await getArticleBySlug(slug);
  if (!data) notFound();

  const { article, briefing, related } = data;
  const tickers = article.relatedTickers;

  const prev = related[0];
  const next = related[1] ?? related[0];

  return (
    <>
      <SiteHeader briefingDate={briefing.briefingDate} active="article" />
      <MarketTicker indices={briefing.marketSnapshot.indices} />
      <main className="mx-auto max-w-7xl px-6 py-12 lg:px-16">
        <div className="mb-8 flex justify-end">
          <Link href="/" className="text-sm text-[#0066FF] hover:underline">
            ← 브리핑으로
          </Link>
        </div>

        <div className="grid gap-16 lg:grid-cols-[1fr_360px]">
          <article>
            <div className="flex flex-wrap items-center gap-3">
              <Badge variant="secondary" className="font-mono text-[11px]">
                {article.category}
              </Badge>
              <span className={cn("font-mono text-[11px]", sentimentColor(article.sentiment))}>
                {sentimentLabel(article.sentiment)}
              </span>
              <span className="text-muted-foreground font-mono text-[11px]">
                {formatBriefingDate(briefing.briefingDate)} · 3분 읽기
              </span>
            </div>

            <h1 className="mt-6 font-serif text-4xl leading-tight font-semibold sm:text-5xl">
              {article.title}
            </h1>
            <p className="text-muted-foreground mt-6 text-lg leading-relaxed">{article.excerpt}</p>

            <div className="relative mt-8 h-64 overflow-hidden rounded-md sm:h-72">
              <Image
                src={getCategoryImage(article.category)}
                alt={article.title}
                fill
                className="object-cover"
                sizes="(max-width: 800px) 100vw, 800px"
              />
            </div>

            <div className="prose prose-neutral dark:prose-invert mt-8 max-w-none">
              {article.body.split("\n").map((paragraph) => (
                <p
                  key={paragraph.slice(0, 32)}
                  className="text-foreground/90 mb-5 text-base leading-7"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {article.keyTakeaways.length > 0 && (
              <div className="border-border bg-muted/30 mt-10 rounded-md border p-6">
                <p className="text-muted-foreground font-mono text-[10px] tracking-[0.2em]">
                  KEY TAKEAWAYS
                </p>
                <ul className="mt-4 space-y-3">
                  {article.keyTakeaways.map((point) => (
                    <li key={point} className="flex gap-3 text-[15px]">
                      <span className="text-[#0066FF]">•</span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>

          <aside className="space-y-6">
            <div className="border-border bg-muted/20 rounded-md border p-6">
              <h2 className="font-serif text-xl font-semibold">관련 뉴스</h2>
              <ul className="divide-border mt-4 divide-y">
                {related.map((item) => (
                  <li key={item.id} className="py-4 first:pt-0">
                    <Link href={`/article/${item.slug}`} className="group block">
                      <span className="text-muted-foreground font-mono text-[9px]">
                        {item.category}
                      </span>
                      <p className="mt-1 text-sm leading-snug font-medium group-hover:text-[#0066FF]">
                        {item.title}
                      </p>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {tickers.length > 0 && (
              <div className="rounded-md bg-[#1a1a1a] p-6 text-white">
                <p className="font-mono text-[10px] tracking-[0.2em] text-neutral-400">
                  RELATED TICKERS
                </p>
                <ul className="mt-4 space-y-3">
                  {tickers.map((t) => (
                    <li key={t.symbol} className="flex items-center justify-between text-sm">
                      <span className="font-mono font-semibold">{t.symbol}</span>
                      <div className="flex gap-3 font-mono text-xs">
                        <span className="text-neutral-400">{t.price}</span>
                        <span className={t.positive ? "text-emerald-400" : "text-red-400"}>
                          {t.change}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>

        <div className="mt-16 grid gap-4 sm:grid-cols-2">
          {prev && (
            <Link
              href={`/article/${prev.slug}`}
              className="border-border bg-muted/20 hover:bg-muted/40 rounded-md border p-5 transition-colors"
            >
              <p className="text-muted-foreground font-mono text-[10px]">← 이전</p>
              <p className="mt-2 font-medium">{prev.title}</p>
            </Link>
          )}
          {next && (
            <Link
              href={`/article/${next.slug}`}
              className="border-border bg-muted/20 hover:bg-muted/40 rounded-md border p-5 text-right transition-colors"
            >
              <p className="text-muted-foreground font-mono text-[10px]">다음 →</p>
              <p className="mt-2 font-medium">{next.title}</p>
            </Link>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
