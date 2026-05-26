import Link from "next/link";

import { Input } from "@/components/ui/input";
import { ARCHIVE_FILTERS, buildArchiveHref, type ArchiveQuery } from "@/lib/archive";
import { cn } from "@/lib/utils";

type ArchiveToolbarProps = {
  query: ArchiveQuery;
};

export function ArchiveToolbar({ query }: ArchiveToolbarProps) {
  return (
    <div className="mt-10 flex flex-wrap items-center gap-3">
      {ARCHIVE_FILTERS.map((filter) => {
        const active = query.filter === filter;
        const href = buildArchiveHref({ ...query, filter, page: 1 });

        return (
          <Link
            key={filter}
            href={href}
            className={cn(
              "rounded-full px-4 py-2 text-sm transition-colors",
              active
                ? "bg-foreground text-background"
                : "bg-muted text-muted-foreground hover:text-foreground",
            )}
            aria-current={active ? "page" : undefined}
          >
            {filter}
          </Link>
        );
      })}

      <form
        method="get"
        action="/archive"
        className="ml-auto flex w-full max-w-[280px] gap-2 sm:ml-0"
      >
        {query.filter !== "전체" && (
          <input type="hidden" name="filter" value={query.filter} />
        )}
        <Input
          type="search"
          name="q"
          defaultValue={query.q}
          placeholder="요약·태그·날짜 검색..."
          className="h-9 flex-1 rounded-md"
          aria-label="브리핑 검색"
        />
        <button
          type="submit"
          className="h-9 shrink-0 rounded-md bg-foreground px-3 text-sm text-background transition-colors hover:bg-foreground/90"
        >
          검색
        </button>
      </form>
    </div>
  );
}
