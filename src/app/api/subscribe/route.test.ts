import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const dbStub = {
  select: vi.fn(),
  insert: vi.fn(),
  update: vi.fn(),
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
    dbStub.update.mockReset();
    // default: existing-subscriber probe returns empty, insert/update are no-ops
    dbStub.select.mockReturnValue({
      from: () => ({
        where: () => ({ limit: async () => [] }),
      }),
    });
    dbStub.insert.mockReturnValue({ values: async () => undefined });
    dbStub.update.mockReturnValue({
      set: () => ({ where: async () => undefined }),
    });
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

  it("creates a new pending subscriber and prompts confirmation", async () => {
    type Inserted = {
      manageToken?: string;
      preferences?: { categories: string[]; frequency: string };
    };
    const valuesSpy = vi.fn(async (_row: Inserted) => undefined);
    dbStub.insert.mockReturnValue({ values: valuesSpy });
    const POST = await freshPost();
    const res = await POST(makeRequest({ email: "user@example.com" }, "10.0.0.2"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.message).toMatch(/확인 이메일/);
    expect(dbStub.insert).toHaveBeenCalledTimes(1);
    expect(dbStub.update).not.toHaveBeenCalled();
    const inserted = valuesSpy.mock.calls[0]![0];
    expect(inserted.manageToken).toBeTruthy();
    expect(inserted.preferences).toEqual({ categories: [], frequency: "daily" });
  });

  it("rejects invalid preferences payloads with 400", async () => {
    const POST = await freshPost();
    const res = await POST(
      makeRequest(
        { email: "user@example.com", preferences: { frequency: "bogus", categories: [] } },
        "10.0.0.7",
      ),
    );
    expect(res.status).toBe(400);
  });

  it("persists supplied preferences on a fresh subscription", async () => {
    type Inserted = { preferences: { categories: string[]; frequency: string } };
    const valuesSpy = vi.fn(async (_row: Inserted) => undefined);
    dbStub.insert.mockReturnValue({ values: valuesSpy });
    const POST = await freshPost();
    const res = await POST(
      makeRequest(
        {
          email: "user@example.com",
          preferences: { categories: ["Tech", "tech", "finance"], frequency: "weekdays" },
        },
        "10.0.0.8",
      ),
    );
    expect(res.status).toBe(200);
    const inserted = valuesSpy.mock.calls[0]![0];
    expect(inserted.preferences.frequency).toBe("weekdays");
    expect(inserted.preferences.categories.sort()).toEqual(["finance", "tech"]);
  });

  it("regenerates a token when the subscriber exists but is not active", async () => {
    dbStub.select.mockReturnValue({
      from: () => ({
        where: () => ({
          limit: async () => [{ id: "existing", email: "user@example.com", status: "pending" }],
        }),
      }),
    });
    const POST = await freshPost();
    const res = await POST(makeRequest({ email: "user@example.com" }, "10.0.0.3"));
    expect(res.status).toBe(200);
    expect(dbStub.insert).not.toHaveBeenCalled();
    expect(dbStub.update).toHaveBeenCalledTimes(1);
  });

  it("returns idempotent success without touching the row for active subscribers", async () => {
    dbStub.select.mockReturnValue({
      from: () => ({
        where: () => ({
          limit: async () => [{ id: "existing", email: "user@example.com", status: "active" }],
        }),
      }),
    });
    const POST = await freshPost();
    const res = await POST(makeRequest({ email: "user@example.com" }, "10.0.0.4"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.message).toMatch(/이미 구독/);
    expect(dbStub.insert).not.toHaveBeenCalled();
    expect(dbStub.update).not.toHaveBeenCalled();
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
