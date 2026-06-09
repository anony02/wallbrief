import type { SentimentTrendPoint } from "@/lib/data/sentiment";
import { formatBriefingDate } from "@/lib/format";
import { clampScore, sentimentBand } from "@/lib/sentiment";
import { cn } from "@/lib/utils";

type SentimentTrendProps = {
  points: SentimentTrendPoint[];
  className?: string;
};

const TRACK_HEIGHT = 72; // px

export function SentimentTrend({ points, className }: SentimentTrendProps) {
  if (points.length === 0) return null;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <div className="text-muted-foreground flex items-center justify-between font-mono text-[10px] tracking-[0.2em]">
        <span>최근 {points.length}일 트렌드</span>
        <span>탐욕 100</span>
      </div>

      <div className="relative flex items-end gap-[3px]" style={{ height: `${TRACK_HEIGHT}px` }}>
        {/* 50 (중립) reference line */}
        <div className="bg-border absolute inset-x-0 top-1/2 h-px -translate-y-1/2" />

        {points.map((point) => {
          const value = clampScore(point.score);
          const band = sentimentBand(value);
          const height = (value / 100) * TRACK_HEIGHT;

          return (
            <div
              key={point.date}
              className="relative flex flex-1 items-end"
              style={{ height: `${TRACK_HEIGHT}px` }}
              title={`${formatBriefingDate(point.date)} · ${value} (${band.label})`}
            >
              <span
                className="w-full rounded-t-sm"
                style={{ height: `${Math.max(height, 2)}px`, backgroundColor: band.hex }}
              />
            </div>
          );
        })}
      </div>

      <div className="text-muted-foreground flex items-center justify-between font-mono text-[10px] tracking-[0.2em]">
        <span>{formatBriefingDate(points[0]!.date)}</span>
        <span>공포 0</span>
      </div>
    </div>
  );
}
