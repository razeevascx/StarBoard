// lib/rate-limit.ts
const windows = new Map<string, number[]>();

export function checkRateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const recent = (windows.get(key) ?? []).filter(
    (timestamp) => now - timestamp < windowMs,
  );

  if (recent.length >= limit) {
    windows.set(key, recent);
    return {
      allowed: false,
      retryAfter: Math.max(
        1,
        Math.ceil((windowMs - (now - (recent[0] ?? now))) / 1000),
      ),
    };
  }

  recent.push(now);
  windows.set(key, recent);
  return { allowed: true, retryAfter: 0 };
}
