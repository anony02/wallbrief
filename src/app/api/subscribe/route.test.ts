import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const dbStub = {
  select: vi.fn(),
  insert: vi.fn(),
};

vi.mock("@/lib/db", () => ({
  db: dbStub,
  requireDb: () => dbStub,
}));

vi.mock("@/lib/env", () => ({
  env: {
    DATABASE_URL: "postgres://test",
    RESEND_API_KEY: undefined,
    RESEND_FROM_EMAIL: undefined,
    NEXT_PUBLIC_SITE_URL: "https://wallbrief.test",
  },
  hasDatabase: () => true,
}));

// Reset the in-memory rate limit state between tests by re-importing.
async function freshPost() {
  vi.resetModules();
  const mod = await import("./route");
  return mod.POST;
}

function makeRequest(body: unknown, ip = "1.2.3.4") {
  return new Request("http://test/api/subscribe", {
    method: "POST",
    headers: { "content-type": "application/json", "x-forwarded-for": ip },
    body: JSON.stringify(body),
  });
}

describe("POST /api/subscribe", () => {
  beforeEach(() => {
    dbStub.select.mockReset();
    dbStub.insert.mockReset();
    // default: existing-subscriber probe returns empty, insert is a no-op
    dbStub.select.mockReturnValue({
      from: () => ({
        where: () => ({ limit: async () => [] }),
      }),
    });
    dbStub.insert.mockReturnValue({ values: async () => undefined });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("rejects invalid email payloads with 400", async () => {
    const POST = await freshPost();
    const res = await POST(makeRequest({ email: "not-an-email" }, "10.0.0.1"));
    expect(res.status).toBe(400);
    const body = await res.json();
    expect(body.error).toBeTruthy();
  });

  it("creates a new subscriber and returns 200", async () => {
    const POST = await freshPost();
    const res = await POST(makeRequest({ email: "user@example.com" }, "10.0.0.2"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.message).toMatch(/구독/);
    expect(dbStub.insert).toHaveBeenCalledTimes(1);
  });

  it("does not re-insert an existing subscriber but still returns success", async () => {
    dbStub.select.mockReturnValue({
      from: () => ({
        where: () => ({
          limit: async () => [{ id: "existing", email: "user@example.com" }],
        }),
      }),
    });
    const POST = await freshPost();
    const res = await POST(makeRequest({ email: "user@example.com" }, "10.0.0.3"));
    expect(res.status).toBe(200);
    expect(dbStub.insert).not.toHaveBeenCalled();
  });

  it("rate-limits a single IP after the burst threshold", async () => {
    const POST = await freshPost();
    const ip = "10.0.0.99";
    const responses = [] as Response[];
    for (let i = 0; i < 6; i += 1) {
      responses.push(await POST(makeRequest({ email: `u${i}@example.com` }, ip)));
    }
    const statuses = responses.map((r) => r.status);
    // first 5 succeed (200), 6th is throttled (429)
    expect(statuses.slice(0, 5)).toEqual([200, 200, 200, 200, 200]);
    expect(statuses[5]).toBe(429);
  });
});
