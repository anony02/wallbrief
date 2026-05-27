import Link from "next/link";
import { ArrowRight } from "lucide-react";

import type { Article } from "@/lib/db/schema";
import { formatBriefingDate, sentimentColor, sentimentLabel } from "@/lib/format";
import { cn } from "@/lib/utils";

type NewsListProps = {
  articles: Article[];
  briefingDate: string;
};

export function NewsList({ articles, briefingDate }: NewsListProps) {
  return (
    <section aria-label="주요 뉴스" className="mx-auto max-w-7xl px-6 py-16 lg:px-16">
      <div className="mb-10 flex items-end justify-between">
        <div>
          <p className="text-muted-foreground font-mono text-[10px] tracking-[0.2em]">SECTION 02</p>
          <h2 className="mt-2 font-serif text-4xl font-semibold">주요 뉴스 {articles.length}선</h2>
        </div>
        <Link href="/archive" className="text-sm text-[#0066FF] hover:underline">
          전체 보기 →
        </Link>
      </div>
      <ul aria-label="뉴스 목록" className="divide-border border-border divide-y border-t">
        {articles.map((article, index) => (
          <li key={article.id}>
            <Link
              href={`/article/${article.slug}`}
              className="group hover:bg-muted/40 flex gap-8 py-7 transition-colors"
            >
              <div className="flex w-12 shrink-0 flex-col items-center gap-2 pt-1">
                <span className="text-muted-foreground/60 font-mono text-xs">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span
                  className={cn(
                    "size-2 rounded-full",
                    article.sentiment === "positive" && "bg-emerald-500",
                    article.sentiment === "neutral" && "bg-amber-500",
                    article.sentiment === "negative" && "bg-red-400",
                  )}
                />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="bg-muted text-muted-foreground rounded px-2.5 py-1 font-mono text-[10px]">
                    {article.category}
                  </span>
                  <span className={cn("font-mono text-[10px]", sentimentColor(article.sentiment))}>
                    {sentimentLabel(article.sentiment)}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-xl leading-snug font-semibold group-hover:text-[#0066FF] sm:text-2xl">
                  {article.title}
                </h3>
                <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                  {article.excerpt}
                </p>
              </div>
              <ArrowRight className="text-muted-foreground/40 mt-2 size-5 shrink-0 transition-transform group-hover:translate-x-1 group-hover:text-[#0066FF]" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="text-muted-foreground mt-6 text-xs">
        {formatBriefingDate(briefingDate)} 브리핑
      </p>
    </section>
  );
}
