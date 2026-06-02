import { beforeEach, describe, expect, it, vi } from "vitest";

// --- hoisted shared mock state ---------------------------------------------
// vi.mock factories are hoisted above the module body, so anything they close
// over must live inside vi.hoisted().

const h = vi.hoisted(() => {
  const sendMock = vi.fn();
  const getBriefingByDate = vi.fn();
  const insertValues = vi.fn();
  const state = {
    activeSubs: [] as unknown[],
    priorSends: [] as unknown[],
    selectCall: 0,
  };
  return { sendMock, getBriefingByDate, insertValues, state };
});

vi.mock("resend", () => ({
  Resend: class {
    emails = { send: h.sendMock };
  },
}));

vi.mock("@/emails/daily-briefing", () => ({
  DailyBriefing: vi.fn(() => null),
}));

vi.mock("@/lib/env", () => ({
  env: {
    DATABASE_URL: "postgres://test",
    RESEND_API_KEY: "re_test",
    RESEND_FROM_EMAIL: "brief@wallbrief.test",
    NEXT_PUBLIC_SITE_URL: "https://wallbrief.test",
  },
  hasDatabase: () => true,
}));

vi.mock("@/lib/data/briefings", () => ({
  getBriefingByDate: (...args: unknown[]) => h.getBriefingByDate(...args),
}));

vi.mock("@/lib/db", () => {
  // The pipeline selects active subscribers first, then prior sends.
  const dbStub = {
    select: vi.fn(() => ({
      from: vi.fn(() => ({
        where: vi.fn(() => {
          h.state.selectCall += 1;
          return Promise.resolve(
            h.state.selectCall === 1 ? h.state.activeSubs : h.state.priorSends,
          );
        }),
      })),
    })),
    insert: vi.fn(() => ({
      values: vi.fn((value: unknown) => {
        h.insertValues(value);
        return { onConflictDoUpdate: vi.fn(() => Promise.resolve()) };
      }),
    })),
  };
  return { db: dbStub, requireDb: () => dbStub };
});

import { sendDailyBriefing } from "./send-pipeline";

// --- fixtures --------------------------------------------------------------

const briefing = {
  id: "briefing-1",
  briefingDate: "2026-06-01",
  summary: "오늘의 시장 요약",
  marketSnapshot: {
    indices: [{ name: "S&P 500", value: "5000", change: "+1%", positive: true }],
    sectors: [],
  },
};

const articles = [
  { id: "a1", slug: "2026-06-01-1", category: "tech", title: "T", excerpt: "e" },
  { id: "a2", slug: "2026-06-01-2", category: "macro", title: "M", excerpt: "e" },
];

function subscriber(id: string, frequency: string, categories: string[] = []) {
  return {
    id,
    email: `${id}@test.com`,
    status: "active",
    manageToken: `tok-${id}`,
    preferences: { categories, frequency },
  };
}

// 12:00 KST Monday — daily, weekdays, and weekly are all due.
const MONDAY = new Date("2026-06-01T03:00:00Z");
// 12:00 KST Tuesday — weekly is not due.
const TUESDAY = new Date("2026-06-02T03:00:00Z");

beforeEach(() => {
  vi.clearAllMocks();
  h.state.activeSubs = [];
  h.state.priorSends = [];
  h.state.selectCall = 0;
  h.sendMock.mockResolvedValue({ data: { id: "msg" }, error: null });
});

describe("sendDailyBriefing", () => {
  it("skips when there is no briefing for today", async () => {
    h.getBriefingByDate.mockResolvedValue(null);
    const result = await sendDailyBriefing({ now: MONDAY });
    expect(result).toEqual({ skipped: true, reason: "No briefing for today", date: "2026-06-01" });
    expect(h.sendMock).not.toHaveBeenCalled();
  });

  it("sends to every due subscriber and records each send", async () => {
    h.getBriefingByDate.mockResolvedValue({ briefing, articles });
    h.state.activeSubs = [subscriber("s1", "daily"), subscriber("s2", "weekly")];

    const result = await sendDailyBriefing({ now: MONDAY });

    expect(h.sendMock).toHaveBeenCalledTimes(2);
    expect(result).toMatchObject({ sent: 2, failed: 0, skipped: 0, due: 2 });
    expect(h.insertValues).toHaveBeenCalledTimes(2);
  });

  it("skips subscribers already marked sent for this briefing", async () => {
    h.getBriefingByDate.mockResolvedValue({ briefing, articles });
    h.state.activeSubs = [subscriber("s1", "daily"), subscriber("s2", "daily")];
    h.state.priorSends = [{ subscriberId: "s1", status: "sent" }];

    const result = await sendDailyBriefing({ now: MONDAY });

    expect(h.sendMock).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({ sent: 1, skipped: 1, due: 2 });
  });

  it("excludes subscribers whose frequency is not due today", async () => {
    h.getBriefingByDate.mockResolvedValue({ briefing, articles });
    h.state.activeSubs = [subscriber("s1", "daily"), subscriber("s2", "weekly")];

    const result = await sendDailyBriefing({ now: TUESDAY });

    expect(h.sendMock).toHaveBeenCalledTimes(1);
    expect(result).toMatchObject({ sent: 1, due: 1 });
  });

  it("records a failed send when Resend errors", async () => {
    h.getBriefingByDate.mockResolvedValue({ briefing, articles });
    h.state.activeSubs = [subscriber("s1", "daily")];
    h.sendMock.mockResolvedValue({ data: null, error: { message: "rejected" } });

    const result = await sendDailyBriefing({ now: MONDAY });

    expect(result).toMatchObject({ sent: 0, failed: 1 });
    expect(h.insertValues).toHaveBeenCalledWith(
      expect.objectContaining({ status: "failed", error: "rejected" }),
    );
  });
});
