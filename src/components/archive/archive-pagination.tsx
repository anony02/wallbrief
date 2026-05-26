import Link from "next/link";

import {
  buildArchiveHref,
  getPaginationRange,
  type ArchiveQuery,
} from "@/lib/archive";
import { cn } from "@/lib/utils";

type ArchivePaginationProps = {
  query: ArchiveQuery;
  page: number;
  totalPages: number;
};

export function ArchivePagination({
  query,
  page,
  totalPages,
}: ArchivePaginationProps) {
  if (totalPages <= 1) return null;

  const range = getPaginationRange(page, totalPages);
  const prevHref =
    page > 1 ? buildArchiveHref({ ...query, page: page - 1 }) : null;
  const nextHref =
    page < totalPages
      ? buildArchiveHref({ ...query, page: page + 1 })
      : null;

  return (
    <nav
      className="mt-12 flex justify-center gap-2"
      aria-label="페이지네이션"
    >
      {prevHref ? (
        <Link
          href={prevHref}
          className="flex size-9 items-center justify-center rounded-md border border-border text-sm text-muted-foreground transition-colors hover:bg-muted"
          aria-label="이전 페이지"
        >
          ←
        </Link>
      ) : (
        <span
          className="flex size-9 items-center justify-center rounded-md border border-border text-sm text-muted-foreground/40"
          aria-hidden
        >
          ←
        </span>
      )}

      {range.map((label, index) =>
        label === "ellipsis" ? (
          <span
            key={`ellipsis-${index}`}
            className="flex size-9 items-center justify-center text-sm text-muted-foreground"
            aria-hidden
          >
            …
          </span>
        ) : (
          <Link
            key={label}
            href={buildArchiveHref({ ...query, page: label })}
            className={cn(
              "flex size-9 items-center justify-center rounded-md text-sm transition-colors",
              label === page
                ? "bg-foreground text-background"
                : "border border-border text-muted-foreground hover:bg-muted",
            )}
            aria-current={label === page ? "page" : undefined}
          >
            {label}
          </Link>
        ),
      )}

      {nextHref ? (
        <Link
          href={nextHref}
          className="flex size-9 items-center justify-center rounded-md border border-border text-sm text-muted-foreground transition-colors hover:bg-muted"
          aria-label="다음 페이지"
        >
          →
        </Link>
      ) : (
        <span
          className="flex size-9 items-center justify-center rounded-md border border-border text-sm text-muted-foreground/40"
          aria-hidden
        >
          →
        </span>
      )}
    </nav>
  );
}
