/* eslint-disable no-console -- centralized log sink */

/**
 * Structured logger. Emits JSON in production, dev-friendly prefix in development.
 * Use `logger.child({ scope: "..." })` to bind a permanent context to a logger.
 */

type LogLevel = "debug" | "info" | "warn" | "error";

type LogContext = Record<string, unknown>;

type LogPayload = {
  level: LogLevel;
  scope: string;
  message: string;
  timestamp: string;
} & LogContext;

const LEVEL_RANK: Record<LogLevel, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function activeLevel(): LogLevel {
  const raw = process.env.LOG_LEVEL?.toLowerCase();
  if (raw === "debug" || raw === "info" || raw === "warn" || raw === "error") return raw;
  return process.env.NODE_ENV === "production" ? "info" : "debug";
}

function isProd(): boolean {
  return process.env.NODE_ENV === "production";
}

function serialize(value: unknown): unknown {
  if (value instanceof Error) {
    return { name: value.name, message: value.message, stack: value.stack };
  }
  return value;
}

function emit(payload: LogPayload) {
  if (LEVEL_RANK[payload.level] < LEVEL_RANK[activeLevel()]) return;

  const { level, scope, message, timestamp, ...rest } = payload;
  const serializedRest: LogContext = {};
  for (const [key, value] of Object.entries(rest)) {
    serializedRest[key] = serialize(value);
  }

  if (isProd()) {
    const line = JSON.stringify({ level, scope, message, timestamp, ...serializedRest });
    console[level === "debug" ? "log" : level](line);
    return;
  }

  const prefix = `[${scope}]`;
  const extras = Object.keys(serializedRest).length > 0 ? serializedRest : undefined;
  if (extras) {
    console[level === "debug" ? "log" : level](prefix, message, extras);
  } else {
    console[level === "debug" ? "log" : level](prefix, message);
  }
}

export type Logger = {
  debug: (message: string, context?: LogContext) => void;
  info: (message: string, context?: LogContext) => void;
  warn: (message: string, context?: LogContext) => void;
  error: (message: string, context?: LogContext) => void;
  child: (extra: LogContext & { scope?: string }) => Logger;
};

function build(scope: string, base: LogContext = {}): Logger {
  function log(level: LogLevel, message: string, context: LogContext = {}) {
    emit({
      level,
      scope,
      message,
      timestamp: new Date().toISOString(),
      ...base,
      ...context,
    });
  }

  return {
    debug: (message, context) => log("debug", message, context),
    info: (message, context) => log("info", message, context),
    warn: (message, context) => log("warn", message, context),
    error: (message, context) => log("error", message, context),
    child: (extra) => {
      const { scope: childScope, ...rest } = extra;
      return build(childScope ?? scope, { ...base, ...rest });
    },
  };
}

export function createLogger(scope: string, base?: LogContext): Logger {
  return build(scope, base ?? {});
}

export const logger = createLogger("wallbrief");
