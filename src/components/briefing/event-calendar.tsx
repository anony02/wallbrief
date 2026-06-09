import { CalendarClock, Landmark } from "lucide-react";

import {
  formatEpsEstimate,
  formatEventDate,
  formatRevenueEstimate,
  sessionLabel,
  type MarketEvent,
} from "@/lib/services/calendar";
import { cn } from "@/lib/utils";

type EventCalendarProps = {
  events: MarketEvent[];
};

export function EventCalendar({ events }: EventCalendarProps) {
  if (events.length === 0) return null;

  return (
    <section aria-label="이번 주 일정" className="mx-auto max-w-7xl px-6 py-12 lg:px-16">
      <div className="border-border bg-card rounded-2xl border p-8 sm:p-10">
        <div className="mb-8 flex items-center gap-3">
          <CalendarClock className="size-5 text-[#0066FF]" />
          <div>
            <p className="font-mono text-[11px] tracking-[0.2em] text-[#0066FF]">EVENT CALENDAR</p>
            <h2 className="text-foreground mt-1 font-serif text-2xl font-semibold">
              이번 주 주요 일정
            </h2>
          </div>
        </div>

        <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
          향후 7일간 예정된 어닝·FOMC 일정과 시장 컨센서스 예상치입니다.
        </p>

        <ul className="divide-border border-border divide-y border-t">
          {events.map((event) => (
            <EventRow
              key={`${event.type}-${event.date}-${event.symbol ?? "macro"}`}
              event={event}
            />
          ))}
        </ul>

        <p className="text-muted-foreground/70 mt-6 font-mono text-[10px]">
          예상치 출처: Finnhub · FOMC: Federal Reserve
        </p>
      </div>
    </section>
  );
}

function EventRow({ event }: { event: MarketEvent }) {
  const isFomc = event.type === "fomc";
  const session = sessionLabel(event.session);
  const eps = formatEpsEstimate(event.epsEstimate);
  const revenue = formatRevenueEstimate(event.revenueEstimate);

  return (
    <li className="flex items-center gap-4 py-4">
      <span className="text-muted-foreground w-20 shrink-0 font-mono text-xs">
        {formatEventDate(event.date)}
      </span>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          {isFomc ? (
            <Landmark className="size-4 shrink-0 text-amber-500" />
          ) : (
            <span className="bg-muted text-foreground rounded px-2 py-0.5 font-mono text-xs font-semibold">
              {event.symbol}
            </span>
          )}
          <span
            className={cn(
              "truncate text-sm",
              isFomc ? "text-foreground font-semibold" : "text-muted-foreground",
            )}
          >
            {isFomc ? event.label : "실적 발표"}
          </span>
          {session && (
            <span className="text-muted-foreground/70 rounded border border-current/20 px-1.5 py-0.5 font-mono text-[10px]">
              {session}
            </span>
          )}
        </div>
      </div>

      {!isFomc && (eps || revenue) && (
        <div className="shrink-0 text-right">
          {eps && (
            <p className="text-foreground font-mono text-sm">
              EPS <span className="font-semibold">{eps}</span>
            </p>
          )}
          {revenue && <p className="text-muted-foreground font-mono text-[11px]">매출 {revenue}</p>}
        </div>
      )}
    </li>
  );
}
