import { getEnv } from "@/lib/env";
import { ApiError } from "@/lib/api";

// Simple in-memory fixed-window rate limiter (per instance).
// Suitable for demo/single-instance deployments; swap for Redis in production.

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();

export function rateLimit(key: string, limit?: number, windowMs = 60_000) {
  const env = getEnv();
  const max = limit ?? env.AUTH_RATE_LIMIT;
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return;
  }
  bucket.count += 1;
  if (bucket.count > max) {
    throw new ApiError(429, "RATE_LIMITED", "Too many requests. Please try again later.");
  }
}

export function clientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return request.headers.get("x-real-ip") ?? "unknown";
}
