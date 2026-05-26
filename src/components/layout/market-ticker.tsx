import type { MarketIndex } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

type MarketTickerProps = {
  indices: MarketIndex[];
};

const MOBILE_LABELS: Record<string, string> = {
  "S&P 500": "S&P",
  NASDAQ: "NDQ",
  DOW: "DOW",
};

function TickerCell({
  index,
  compact,
}: {
  index: MarketIndex;
  compact: boolean;
}) {
  const label = compact
    ? (MOBILE_LABELS[index.name] ?? index.name)
    : index.name;

  return (
    <div
      className={cn(
        "min-w-0",
        compact
          ? "flex flex-col items-center gap-0.5 text-center"
          : "flex items-center gap-3",
      )}
    >
      <span
        className={cn(
          "font-mono tracking-wide text-neutral-400",
          compact ? "text-[10px] leading-none" : "text-[11px]",
        )}
      >
        {label}
      </span>
      <span
        className={cn(
          "font-semibold tabular-nums",
          compact ? "text-xs leading-tight" : "text-sm",
        )}
      >
        {index.value}
      </span>
      <span
        className={cn(
          "font-mono tabular-nums leading-none",
          compact ? "text-[10px]" : "text-xs",
          index.positive ? "text-emerald-400" : "text-red-400",
        )}
      >
        {index.change}
      </span>
    </div>
  );
}

export function MarketTicker({ indices }: MarketTickerProps) {
  return (
    <div className="bg-[#1a1a1a] text-white dark:bg-black">
      {/* Narrow phones: 3-column grid — no horizontal clip */}
      <div className="mx-auto grid max-w-7xl grid-cols-3 gap-1 px-3 py-3 md:hidden">
        {indices.map((index) => (
          <TickerCell key={index.name} index={index} compact />
        ))}
      </div>

      {/* Tablet+ : single row */}
      <div className="mx-auto hidden h-12 max-w-7xl items-center justify-center gap-8 px-6 md:flex lg:gap-12 lg:px-16">
        {indices.map((index) => (
          <TickerCell key={index.name} index={index} compact={false} />
        ))}
      </div>
    </div>
  );
}
