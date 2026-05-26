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
    <section className="mx-auto max-w-7xl px-6 py-16 lg:px-16">
      <div className="mb-10 flex items-end justify-between">
        <div>
          <p className="font-mono text-[10px] tracking-[0.2em] text-muted-foreground">
            SECTION 02
          </p>
          <h2 className="mt-2 font-serif text-4xl font-semibold">
            주요 뉴스 {articles.length}선
          </h2>
        </div>
        <Link
          href="/archive"
          className="text-sm text-[#0066FF] hover:underline"
        >
          전체 보기 →
        </Link>
      </div>
      <ul className="divide-y divide-border border-t border-border">
        {articles.map((article, index) => (
          <li key={article.id}>
            <Link
              href={`/article/${article.slug}`}
              className="group flex gap-8 py-7 transition-colors hover:bg-muted/40"
            >
              <div className="flex w-12 shrink-0 flex-col items-center gap-2 pt-1">
                <span className="font-mono text-xs text-muted-foreground/60">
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
                  <span className="rounded bg-muted px-2.5 py-1 font-mono text-[10px] text-muted-foreground">
                    {article.category}
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[10px]",
                      sentimentColor(article.sentiment),
                    )}
                  >
                    {sentimentLabel(article.sentiment)}
                  </span>
                </div>
                <h3 className="mt-2 font-serif text-xl font-semibold leading-snug group-hover:text-[#0066FF] sm:text-2xl">
                  {article.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {article.excerpt}
                </p>
              </div>
              <ArrowRight className="mt-2 size-5 shrink-0 text-muted-foreground/40 transition-transform group-hover:translate-x-1 group-hover:text-[#0066FF]" />
            </Link>
          </li>
        ))}
      </ul>
      <p className="mt-6 text-xs text-muted-foreground">
        {formatBriefingDate(briefingDate)} 브리핑
      </p>
    </section>
  );
}
