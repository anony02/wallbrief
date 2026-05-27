import { describe, expect, it } from "vitest";
import { normalizeArticleSlug } from "./slug";

describe("normalizeArticleSlug", () => {
  it("decodes URI-encoded Korean slug", () => {
    const encoded = encodeURIComponent("미국-시장-브리핑");
    expect(normalizeArticleSlug(encoded)).toBe("미국-시장-브리핑");
  });

  it("handles already decoded slug", () => {
    expect(normalizeArticleSlug("hello-world")).toBe("hello-world");
  });

  it("trims whitespace", () => {
    expect(normalizeArticleSlug("  slug  ")).toBe("slug");
  });

  it("handles malformed URI gracefully", () => {
    expect(normalizeArticleSlug("%E0%A4%A")).toBeTruthy();
  });
});
