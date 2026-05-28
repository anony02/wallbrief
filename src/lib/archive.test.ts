import { describe, expect, it } from "vitest";

import {
  archiveFilterToQuery,
  buildArchiveHref,
  getPaginationRange,
  parseArchiveFilter,
  parseArchivePage,
} from "./archive";

describe("parseArchiveFilter", () => {
  it("returns 전체 when value is missing or unknown", () => {
    expect(parseArchiveFilter(undefined)).toBe("전체");
    expect(parseArchiveFilter("invalid")).toBe("전체");
  });

  it("accepts known filters", () => {
    expect(parseArchiveFilter("2026")).toBe("2026");
    expect(parseArchiveFilter("매크로")).toBe("매크로");
  });
});

describe("parseArchivePage", () => {
  it("defaults to 1 for invalid or missing input", () => {
    expect(parseArchivePage(undefined)).toBe(1);
    expect(parseArchivePage("abc")).toBe(1);
    expect(parseArchivePage("-2")).toBe(1);
  });

  it("returns the parsed page", () => {
    expect(parseArchivePage("3")).toBe(3);
  });
});

describe("buildArchiveHref", () => {
  it("returns /archive without params for default state", () => {
    expect(buildArchiveHref({ filter: "전체", q: "", page: 1 })).toBe("/archive");
  });

  it("adds filter, q, and page when set", () => {
    expect(buildArchiveHref({ filter: "2026", q: "fed", page: 2 })).toBe(
      "/archive?filter=2026&q=fed&page=2",
    );
  });

  it("trims search query whitespace", () => {
    expect(buildArchiveHref({ filter: "전체", q: "  fed  ", page: 1 })).toBe("/archive?q=fed");
  });
});

describe("archiveFilterToQuery", () => {
  it("maps year filters", () => {
    expect(archiveFilterToQuery("2026")).toEqual({ year: "2026" });
    expect(archiveFilterToQuery("2025")).toEqual({ year: "2025" });
  });

  it("maps category filters", () => {
    expect(archiveFilterToQuery("매크로")).toEqual({ category: "매크로" });
    expect(archiveFilterToQuery("실적")).toEqual({ category: "실적" });
  });

  it("returns empty for 전체", () => {
    expect(archiveFilterToQuery("전체")).toEqual({});
  });
});

describe("getPaginationRange", () => {
  it("returns empty for total <= 1", () => {
    expect(getPaginationRange(1, 0)).toEqual([]);
    expect(getPaginationRange(1, 1)).toEqual([]);
  });

  it("returns dense range for small totals", () => {
    expect(getPaginationRange(2, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("inserts ellipses for large totals", () => {
    expect(getPaginationRange(5, 20)).toEqual([1, "ellipsis", 4, 5, 6, "ellipsis", 20]);
  });

  it("does not insert a leading ellipsis when current is near start", () => {
    expect(getPaginationRange(2, 20)).toEqual([1, 2, 3, "ellipsis", 20]);
  });

  it("does not insert a trailing ellipsis when current is near end", () => {
    expect(getPaginationRange(19, 20)).toEqual([1, "ellipsis", 18, 19, 20]);
  });
});
