import Link from "next/link";

import { Badge } from "@/components/ui/badge";
import type { ArchiveListItem } from "@/lib/data/briefings";

type ArchiveListProps = {
  items: ArchiveListItem[];
  today: string;
};

export function ArchiveList({ items, today }: ArchiveListProps) {
  return (
    <ul className="mt-8 divide-y divide-border border-t border-border">
      {items.map((item) => {
        const isToday = item.briefingDate === today;

        return (
          <li key={item.id}>
            <Link
              href={isToday ? "/" : `/archive?date=${item.briefingDate}`}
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
  );
}
