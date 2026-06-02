import { describe, expect, it } from "vitest";

import {
  isFrequencyDueOn,
  kstDateString,
  kstWeekday,
  selectArticlesForCategories,
} from "./send-schedule";

// 2026-06-01 is a Monday (KST); 2026-06-06 a Saturday, 2026-06-07 a Sunday.
const MON = new Date("2026-06-01T03:00:00Z"); // 12:00 KST Mon
const TUE = new Date("2026-06-02T03:00:00Z"); // 12:00 KST Tue
const SAT = new Date("2026-06-06T03:00:00Z"); // 12:00 KST Sat

describe("kstDateString", () => {
  it("returns the KST calendar date, crossing the UTC day boundary", () => {
    // 16:00 UTC on Jun 1 is 01:00 KST on Jun 2.
    expect(kstDateString(new Date("2026-06-01T16:00:00Z"))).toBe("2026-06-02");
    expect(kstDateString(new Date("2026-06-01T03:00:00Z"))).toBe("2026-06-01");
  });
});

describe("kstWeekday", () => {
  it("returns 0=Sun..6=Sat in KST", () => {
    expect(kstWeekday(MON)).toBe(1);
    expect(kstWeekday(TUE)).toBe(2);
    expect(kstWeekday(SAT)).toBe(6);
  });
});

describe("isFrequencyDueOn", () => {
  it("daily is always due", () => {
    expect(isFrequencyDueOn("daily", MON)).toBe(true);
    expect(isFrequencyDueOn("daily", SAT)).toBe(true);
  });

  it("weekdays is due Mon-Fri only", () => {
    expect(isFrequencyDueOn("weekdays", MON)).toBe(true);
    expect(isFrequencyDueOn("weekdays", TUE)).toBe(true);
    expect(isFrequencyDueOn("weekdays", SAT)).toBe(false);
  });

  it("weekly is due Monday only", () => {
    expect(isFrequencyDueOn("weekly", MON)).toBe(true);
    expect(isFrequencyDueOn("weekly", TUE)).toBe(false);
    expect(isFrequencyDueOn("weekly", SAT)).toBe(false);
  });
});

describe("selectArticlesForCategories", () => {
  const articles = [
    { category: "tech", title: "a" },
    { category: "Macro", title: "b" },
    { category: "finance", title: "c" },
  ];

  it("returns all articles when no categories are chosen", () => {
    expect(selectArticlesForCategories(articles, [])).toEqual(articles);
  });

  it("filters to matching categories, case-insensitively", () => {
    expect(selectArticlesForCategories(articles, ["tech", "macro"])).toEqual([
      { category: "tech", title: "a" },
      { category: "Macro", title: "b" },
    ]);
  });

  it("falls back to all articles when nothing matches", () => {
    expect(selectArticlesForCategories(articles, ["crypto"])).toEqual(articles);
  });
});
