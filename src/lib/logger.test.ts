import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createLogger } from "./logger";

const originalEnv = { ...process.env };

describe("logger", () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    process.env = { ...originalEnv };
  });

  it("emits dev-friendly output with scope prefix in non-production", () => {
    vi.stubEnv("NODE_ENV", "development");
    process.env.LOG_LEVEL = "debug";
    const spy = vi.spyOn(console, "info").mockImplementation(() => {});
    const log = createLogger("test");

    log.info("hello", { foo: 1 });

    expect(spy).toHaveBeenCalledWith("[test]", "hello", { foo: 1 });
  });

  it("emits JSON in production", () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.LOG_LEVEL = "info";
    const spy = vi.spyOn(console, "warn").mockImplementation(() => {});
    const log = createLogger("svc");

    log.warn("watch out", { code: 42 });

    expect(spy).toHaveBeenCalledOnce();
    const payload = JSON.parse(spy.mock.calls[0]![0] as string);
    expect(payload).toMatchObject({
      level: "warn",
      scope: "svc",
      message: "watch out",
      code: 42,
    });
    expect(payload.timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("suppresses output below the active level", () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.LOG_LEVEL = "warn";
    const spy = vi.spyOn(console, "info").mockImplementation(() => {});
    const log = createLogger("svc");

    log.info("noise");

    expect(spy).not.toHaveBeenCalled();
  });

  it("serializes Error instances with name, message, and stack", () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.LOG_LEVEL = "error";
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    const log = createLogger("svc");

    log.error("boom", { error: new Error("kaboom") });

    const payload = JSON.parse(spy.mock.calls[0]![0] as string);
    expect(payload.error).toMatchObject({ name: "Error", message: "kaboom" });
    expect(payload.error.stack).toContain("kaboom");
  });

  it("child loggers inherit base context", () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.LOG_LEVEL = "info";
    const spy = vi.spyOn(console, "info").mockImplementation(() => {});
    const parent = createLogger("parent");
    const child = parent.child({ requestId: "abc" });

    child.info("ping");

    const payload = JSON.parse(spy.mock.calls[0]![0] as string);
    expect(payload).toMatchObject({ scope: "parent", requestId: "abc", message: "ping" });
  });

  it("child can rescope", () => {
    vi.stubEnv("NODE_ENV", "production");
    process.env.LOG_LEVEL = "info";
    const spy = vi.spyOn(console, "info").mockImplementation(() => {});
    const log = createLogger("parent").child({ scope: "child", trace: "x" });

    log.info("hi");

    const payload = JSON.parse(spy.mock.calls[0]![0] as string);
    expect(payload.scope).toBe("child");
    expect(payload.trace).toBe("x");
  });
});
