import { SummaryCard } from "@/components/briefing/summary-card";
import { formatBriefingDate } from "@/lib/format";

type HeroSectionProps = {
  briefingDate: string;
  summary: string;
  tags: string[];
  variant?: "home" | "archive";
};

export function HeroSection({ briefingDate, summary, tags, variant = "home" }: HeroSectionProps) {
  return (
    <section className="mx-auto grid max-w-7xl gap-12 px-6 py-16 lg:grid-cols-2 lg:gap-20 lg:px-16 lg:py-20">
      <div>
        <p className="font-mono text-[11px] tracking-[0.2em] text-[#0066FF]">
          DAILY US MARKET BRIEF
        </p>
        <h1 className="mt-6 font-serif text-5xl leading-[1.15] font-semibold tracking-tight sm:text-6xl">
          {variant === "archive" ? (
            <>미국 주식 브리핑</>
          ) : (
            <>
              오늘의 미국
              <br />
              주식 브리핑
            </>
          )}
        </h1>
        <p className="text-muted-foreground mt-6 max-w-lg text-base leading-relaxed">
          하루 1회, 미국 증시의 핵심 뉴스를 AI가 요약해 전달합니다. Fed·실적· 빅테크까지 5분이면
          충분합니다.
        </p>
        <div className="text-muted-foreground mt-6 flex flex-wrap items-center gap-4 font-mono text-[11px]">
          <span>업데이트: 오전 7:00 KST</span>
          <span className="bg-border size-1 rounded-full" />
          <span>읽는 시간 약 5분</span>
          <span className="bg-border size-1 rounded-full" />
          <span>{formatBriefingDate(briefingDate)}</span>
        </div>
      </div>
      <SummaryCard summary={summary} tags={tags} />
    </section>
  );
}
