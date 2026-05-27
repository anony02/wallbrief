import { describe, expect, it } from "vitest";
import { formatBriefingDate, sentimentColor, sentimentLabel } from "./format";

describe("formatBriefingDate", () => {
  it("formats YYYY-MM-DD to Korean date string", () => {
    const result = formatBriefingDate("2026-01-05");
    expect(result).toBe("2026.01.05 (월)");
  });
});

describe("sentimentLabel", () => {
  it("returns Korean label for each sentiment", () => {
    expect(sentimentLabel("positive")).toBe("긍정");
    expect(sentimentLabel("neutral")).toBe("중립");
    expect(sentimentLabel("negative")).toBe("부정");
  });
});

describe("sentimentColor", () => {
  it("returns tailwind class for each sentiment", () => {
    expect(sentimentColor("positive")).toContain("emerald");
    expect(sentimentColor("neutral")).toContain("amber");
    expect(sentimentColor("negative")).toContain("red");
  });
});
