const requests = new Map<string, number[]>();

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 5;

export function rateLimit(key: string): { ok: boolean } {
  const now = Date.now();
  const timestamps = requests.get(key) ?? [];
  const recent = timestamps.filter((t) => now - t < WINDOW_MS);

  if (recent.length >= MAX_REQUESTS) {
    requests.set(key, recent);
    return { ok: false };
  }

  recent.push(now);
  requests.set(key, recent);
  return { ok: true };
}
