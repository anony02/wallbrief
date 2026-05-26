import type { SectorSnapshot } from "@/lib/db/schema";
import { cn } from "@/lib/utils";

type SectorGridProps = {
  sectors: SectorSnapshot[];
};

export function SectorGrid({ sectors }: SectorGridProps) {
  return (
    <section className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-6 pb-16 sm:grid-cols-3 lg:grid-cols-6 lg:px-16">
      {sectors.map((sector) => (
        <div
          key={sector.ticker}
          className="rounded-md border border-border bg-muted/30 p-5 dark:bg-muted/20"
        >
          <p className="text-sm font-medium">{sector.name}</p>
          <div className="mt-2 flex items-center gap-2">
            <span className="font-mono text-[11px] text-muted-foreground">
              {sector.ticker}
            </span>
            <span
              className={cn(
                "font-mono text-xs font-semibold",
                sector.positive ? "text-emerald-600" : "text-red-500",
              )}
            >
              {sector.change}
            </span>
          </div>
        </div>
      ))}
    </section>
  );
}
