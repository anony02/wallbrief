import Link from "next/link";

import { MarketTicker } from "@/components/layout/market-ticker";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { Badge } from "@/components/ui/badge";
import { getLatestBriefing, listArchiveBriefings } from "@/lib/data/briefings";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "브리핑 아카이브",
};

const filters = ["전체", "2026", "2025", "매크로", "실적"] as const;

export default async function ArchivePage() {
  const { briefing } = await getLatestBriefing();
  const archive = await listArchiveBriefings();
  const today = briefing.briefingDate;

  return (
    <>
      <SiteHeader active="archive" />
      <MarketTicker indices={briefing.marketSnapshot.indices} />
      <main className="mx-auto max-w-7xl px-6 py-16 lg:px-16">
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#0066FF]">
          ARCHIVE
        </p>
        <h1 className="mt-4 font-serif text-5xl font-semibold">브리핑 아카이브</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          지난 브리핑을 날짜별로 확인하세요. 매일 오전 7시(KST)에 업데이트됩니다.
        </p>

        <div className="mt-10 flex flex-wrap items-center gap-3">
          {filters.map((filter, i) => (
            <button
              key={filter}
              type="button"
              className={cn(
                "rounded-full px-4 py-2 text-sm transition-colors",
                i === 0
                  ? "bg-foreground text-background"
                  : "bg-muted text-muted-foreground hover:text-foreground",
              )}
            >
              {filter}
            </button>
          ))}
          <input
            type="search"
            placeholder="검색..."
            className="ml-auto h-9 w-full max-w-[240px] rounded-md border border-border bg-muted/30 px-3 text-sm outline-none focus:ring-2 focus:ring-[#0066FF]/30 sm:ml-0"
            readOnly
            aria-label="브리핑 검색"
          />
        </div>

        <ul className="mt-8 divide-y divide-border border-t border-border">
          {archive.map((item) => {
            const isToday = item.briefingDate === today;
            return (
              <li key={item.id}>
                <Link
                  href={
                    isToday
                      ? "/"
                      : `/archive?date=${item.briefingDate}`
                  }
                  className="flex flex-col gap-4 py-7 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:gap-8"
                >
                  <div className="w-28 shrink-0">
                    <p className="font-mono text-sm font-semibold">
                      {item.briefingDate.replace(/-/g, ".")}
                    </p>
                    {isToday && (
                      <Badge className="mt-2 bg-[#0066FF] font-mono text-[9px] hover:bg-[#0066FF]">
                        TODAY
                      </Badge>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h2 className="font-serif text-xl font-semibold">
                      {item.headline}
                    </h2>
                    <p className="mt-2 line-clamp-1 text-sm text-muted-foreground">
                      {item.summary}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {item.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded bg-muted px-2.5 py-1 font-mono text-[10px] text-muted-foreground"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="shrink-0 text-right sm:w-28">
                    <p className="font-mono text-xs font-semibold text-emerald-600">
                      {item.indexChange}
                    </p>
                    <p className="mt-2 text-sm text-[#0066FF]">자세히 →</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <nav
          className="mt-12 flex justify-center gap-2"
          aria-label="페이지네이션"
        >
          {["←", "1", "2", "3", "...", "12", "→"].map((label) => (
            <span
              key={label}
              className={cn(
                "flex size-9 items-center justify-center rounded-md text-sm",
                label === "1"
                  ? "bg-foreground text-background"
                  : "border border-border text-muted-foreground",
              )}
            >
              {label}
            </span>
          ))}
        </nav>
      </main>
      <SiteFooter />
    </>
  );
}
