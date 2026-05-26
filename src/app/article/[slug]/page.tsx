import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { MarketTicker } from "@/components/layout/market-ticker";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import { getArticleBySlug } from "@/lib/data/briefings";
import {
  formatBriefingDate,
  sentimentColor,
  sentimentLabel,
} from "@/lib/format";
import { cn } from "@/lib/utils";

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
              <span
                className={cn(
                  "font-mono text-[11px]",
                  sentimentColor(article.sentiment),
                )}
              >
                {sentimentLabel(article.sentiment)}
              </span>
              <span className="font-mono text-[11px] text-muted-foreground">
                {formatBriefingDate(briefing.briefingDate)} · 3분 읽기
              </span>
            </div>

            <h1 className="mt-6 font-serif text-4xl font-semibold leading-tight sm:text-5xl">
              {article.title}
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              {article.excerpt}
            </p>

            <div className="relative mt-8 h-64 overflow-hidden rounded-md sm:h-72">
              <Image
                src="https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&q=80"
                alt=""
                fill
                className="object-cover"
                sizes="(max-width: 800px) 100vw, 800px"
              />
            </div>

            <div className="prose prose-neutral mt-8 max-w-none dark:prose-invert">
              {article.body.split("\n").map((paragraph) => (
                <p
                  key={paragraph.slice(0, 32)}
                  className="mb-5 text-base leading-7 text-foreground/90"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {article.keyTakeaways.length > 0 && (
              <div className="mt-10 rounded-md border border-border bg-muted/30 p-6">
                <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground">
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
            <div className="rounded-md border border-border bg-muted/20 p-6">
              <h2 className="font-serif text-xl font-semibold">관련 뉴스</h2>
              <ul className="mt-4 divide-y divide-border">
                {related.map((item) => (
                  <li key={item.id} className="py-4 first:pt-0">
                    <Link
                      href={`/article/${item.slug}`}
                      className="group block"
                    >
                      <span className="font-mono text-[9px] text-muted-foreground">
                        {item.category}
                      </span>
                      <p className="mt-1 text-sm font-medium leading-snug group-hover:text-[#0066FF]">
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
                    <li
                      key={t.symbol}
                      className="flex items-center justify-between text-sm"
                    >
                      <span className="font-mono font-semibold">{t.symbol}</span>
                      <div className="flex gap-3 font-mono text-xs">
                        <span className="text-neutral-400">{t.price}</span>
                        <span
                          className={
                            t.positive ? "text-emerald-400" : "text-red-400"
                          }
                        >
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
              className="rounded-md border border-border bg-muted/20 p-5 transition-colors hover:bg-muted/40"
            >
              <p className="font-mono text-[10px] text-muted-foreground">
                ← 이전
              </p>
              <p className="mt-2 font-medium">{prev.title}</p>
            </Link>
          )}
          {next && (
            <Link
              href={`/article/${next.slug}`}
              className="rounded-md border border-border bg-muted/20 p-5 text-right transition-colors hover:bg-muted/40"
            >
              <p className="font-mono text-[10px] text-muted-foreground">
                다음 →
              </p>
              <p className="mt-2 font-medium">{next.title}</p>
            </Link>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
