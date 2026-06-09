import { SentimentGauge } from "@/components/briefing/sentiment-gauge";
import { SentimentTrend } from "@/components/briefing/sentiment-trend";
import type { SentimentTrendPoint } from "@/lib/data/sentiment";
import type { MarketSentiment } from "@/lib/db/schema";

type SentimentSectionProps = {
  sentiment: MarketSentiment;
  trend: SentimentTrendPoint[];
};

export function SentimentSection({ sentiment, trend }: SentimentSectionProps) {
  return (
    <section className="mx-auto max-w-7xl px-6 py-12 lg:px-16">
      <div className="border-border bg-card grid gap-10 rounded-2xl border p-8 sm:p-10 lg:grid-cols-[minmax(0,360px)_1fr]">
        <div className="flex flex-col items-center justify-center">
          <p className="font-mono text-[11px] tracking-[0.2em] text-[#0066FF]">SENTIMENT GAUGE</p>
          <h2 className="text-foreground mt-2 mb-6 text-center font-serif text-2xl font-semibold">
            AI 시장 감정 인덱스
          </h2>
          <SentimentGauge score={sentiment.score} />
        </div>

        <div className="flex flex-col justify-center gap-6">
          <p className="text-foreground text-lg leading-relaxed font-medium text-balance">
            {sentiment.summary}
          </p>

          {sentiment.drivers.length > 0 && (
            <ul className="flex flex-col gap-2">
              {sentiment.drivers.map((driver, index) => (
                <li
                  key={index}
                  className="text-muted-foreground flex gap-2.5 text-sm leading-relaxed"
                >
                  <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-[#0066FF]" />
                  <span>{driver}</span>
                </li>
              ))}
            </ul>
          )}

          {trend.length > 1 && <SentimentTrend points={trend} className="mt-2" />}
        </div>
      </div>
    </section>
  );
}
