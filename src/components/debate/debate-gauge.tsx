import { cn } from "@/lib/utils";

type DebateGaugeProps = {
  bull: number;
  bear: number;
  label?: string;
  className?: string;
};

function pct(part: number, total: number): number {
  if (total <= 0) return 50;
  return Math.round((part / total) * 100);
}

export function DebateGauge({ bull, bear, label, className }: DebateGaugeProps) {
  const total = bull + bear;
  const bullPct = pct(bull, total);
  const bearPct = 100 - bullPct;

  return (
    <div className={cn("flex flex-col gap-2", className)}>
      {label && (
        <p className="text-muted-foreground font-mono text-[10px] tracking-[0.2em]">{label}</p>
      )}
      <div className="flex items-center justify-between text-sm font-semibold">
        <span className="text-emerald-500">낙관 {bullPct}%</span>
        <span className="text-muted-foreground font-mono text-[11px]">
          {total.toLocaleString("en-US")}표
        </span>
        <span className="text-red-400">{bearPct}% 비관</span>
      </div>
      <div
        className="bg-muted flex h-3 w-full overflow-hidden rounded-full"
        role="img"
        aria-label={`낙관 ${bullPct}%, 비관 ${bearPct}%`}
      >
        <div
          className="h-full bg-emerald-500 transition-[width] duration-500"
          style={{ width: `${bullPct}%` }}
        />
        <div
          className="h-full bg-red-400 transition-[width] duration-500"
          style={{ width: `${bearPct}%` }}
        />
      </div>
    </div>
  );
}
