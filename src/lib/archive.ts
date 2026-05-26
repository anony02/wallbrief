import type { ArchiveListItem } from "@/lib/data/briefings";

export const ARCHIVE_PAGE_SIZE = 10;

export const ARCHIVE_FILTERS = [
  "전체",
  "2026",
  "2025",
  "매크로",
  "실적",
] as const;

export type ArchiveFilter = (typeof ARCHIVE_FILTERS)[number];

export type ArchiveQuery = {
  filter: ArchiveFilter;
  q: string;
  page: number;
};

export function parseArchiveFilter(value: string | undefined): ArchiveFilter {
  if (value && ARCHIVE_FILTERS.includes(value as ArchiveFilter)) {
    return value as ArchiveFilter;
  }
  return "전체";
}

export function parseArchivePage(value: string | undefined): number {
  const page = Number.parseInt(value ?? "1", 10);
  return Number.isFinite(page) && page > 0 ? page : 1;
}

export function buildArchiveHref(query: ArchiveQuery): string {
  const params = new URLSearchParams();

  if (query.filter !== "전체") {
    params.set("filter", query.filter);
  }
  if (query.q.trim()) {
    params.set("q", query.q.trim());
  }
  if (query.page > 1) {
    params.set("page", String(query.page));
  }

  const qs = params.toString();
  return qs ? `/archive?${qs}` : "/archive";
}

export function filterArchiveItems(
  items: ArchiveListItem[],
  { filter, q }: Pick<ArchiveQuery, "filter" | "q">,
): ArchiveListItem[] {
  let result = items;

  if (filter === "2026" || filter === "2025") {
    result = result.filter((item) => item.briefingDate.startsWith(filter));
  } else if (filter === "매크로" || filter === "실적") {
    result = result.filter(
      (item) =>
        item.tags.some((tag) => tag.includes(filter)) ||
        item.summary.includes(filter),
    );
  }

  const query = q.trim().toLowerCase();
  if (!query) return result;

  return result.filter(
    (item) =>
      item.summary.toLowerCase().includes(query) ||
      item.headline.toLowerCase().includes(query) ||
      item.briefingDate.includes(query) ||
      item.tags.some((tag) => tag.toLowerCase().includes(query)),
  );
}

export function paginateArchiveItems(
  items: ArchiveListItem[],
  page: number,
) {
  const totalItems = items.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / ARCHIVE_PAGE_SIZE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * ARCHIVE_PAGE_SIZE;

  return {
    items: items.slice(start, start + ARCHIVE_PAGE_SIZE),
    page: safePage,
    totalPages,
    totalItems,
  };
}

export function getPaginationRange(
  current: number,
  total: number,
): Array<number | "ellipsis"> {
  if (total <= 1) return [];

  if (total <= 7) {
    return Array.from({ length: total }, (_, index) => index + 1);
  }

  const pages: Array<number | "ellipsis"> = [1];

  if (current > 3) pages.push("ellipsis");

  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let i = start; i <= end; i += 1) pages.push(i);

  if (current < total - 2) pages.push("ellipsis");
  pages.push(total);

  return pages;
}
