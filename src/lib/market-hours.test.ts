import { describe, expect, it } from "vitest";
import { isUsMarketOpen } from "./market-hours";

describe("isUsMarketOpen", () => {
  it("returns true at 10:00 ET on a weekday", () => {
    // 2026-01-05 (Mon) 10:00 ET = 15:00 UTC
    expect(isUsMarketOpen(new Date("2026-01-05T15:00:00Z"))).toBe(true);
  });

  it("returns false before 09:30 ET", () => {
    // 2026-01-05 (Mon) 09:00 ET = 14:00 UTC
    expect(isUsMarketOpen(new Date("2026-01-05T14:00:00Z"))).toBe(false);
  });

  it("returns true at exactly 09:30 ET", () => {
    // 2026-01-05 (Mon) 09:30 ET = 14:30 UTC
    expect(isUsMarketOpen(new Date("2026-01-05T14:30:00Z"))).toBe(true);
  });

  it("returns false at 16:00 ET (close)", () => {
    // 2026-01-05 (Mon) 16:00 ET = 21:00 UTC
    expect(isUsMarketOpen(new Date("2026-01-05T21:00:00Z"))).toBe(false);
  });

  it("returns false on Saturday", () => {
    // 2026-01-10 (Sat) 12:00 ET = 17:00 UTC
    expect(isUsMarketOpen(new Date("2026-01-10T17:00:00Z"))).toBe(false);
  });

  it("returns false on Sunday", () => {
    // 2026-01-11 (Sun) 12:00 ET = 17:00 UTC
    expect(isUsMarketOpen(new Date("2026-01-11T17:00:00Z"))).toBe(false);
  });
});
