import { describe, expect, it } from "vitest";

import { clampScore, scoreToPercent, sentimentBand } from "./sentiment";

describe("clampScore", () => {
  it("clamps to the 0..100 range and rounds", () => {
    expect(clampScore(250)).toBe(100);
    expect(clampScore(-250)).toBe(0);
    expect(clampScore(12.6)).toBe(13);
  });

  it("falls back to 0 for non-finite input", () => {
    expect(clampScore(Number.NaN)).toBe(0);
    expect(clampScore(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe("sentimentBand", () => {
  it("maps scores to the right band", () => {
    expect(sentimentBand(0).key).toBe("extreme-fear");
    expect(sentimentBand(30).key).toBe("fear");
    expect(sentimentBand(50).key).toBe("neutral");
    expect(sentimentBand(60).key).toBe("greed");
    expect(sentimentBand(100).key).toBe("extreme-greed");
  });

  it("uses inclusive lower boundaries", () => {
    expect(sentimentBand(24).key).toBe("extreme-fear");
    expect(sentimentBand(25).key).toBe("fear");
    expect(sentimentBand(45).key).toBe("neutral");
    expect(sentimentBand(55).key).toBe("greed");
    expect(sentimentBand(75).key).toBe("extreme-greed");
  });
});

describe("scoreToPercent", () => {
  it("returns the clamped 0..100 score", () => {
    expect(scoreToPercent(0)).toBe(0);
    expect(scoreToPercent(50)).toBe(50);
    expect(scoreToPercent(100)).toBe(100);
    expect(scoreToPercent(-20)).toBe(0);
  });
});
