import { createHash, randomBytes } from "crypto";
import { cookies } from "next/headers";
import { getEnv } from "@/lib/env";

export const ACCESS_COOKIE = "dm_access";
export const REFRESH_COOKIE = "dm_refresh";

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function generateRefreshToken(): string {
  return randomBytes(48).toString("base64url");
}

function cookieBase() {
  const env = getEnv();
  return {
    httpOnly: true,
    secure: env.COOKIE_SECURE,
    sameSite: "lax" as const,
    path: "/",
    ...(env.COOKIE_DOMAIN ? { domain: env.COOKIE_DOMAIN } : {}),
  };
}

export async function setAuthCookies(accessToken: string, refreshToken: string) {
  const env = getEnv();
  const store = await cookies();
  store.set(ACCESS_COOKIE, accessToken, { ...cookieBase(), maxAge: 15 * 60 });
  store.set(REFRESH_COOKIE, refreshToken, { ...cookieBase(), maxAge: 7 * 24 * 3600 });
}

export async function clearAuthCookies() {
  const store = await cookies();
  store.delete(ACCESS_COOKIE);
  store.delete(REFRESH_COOKIE);
}

export async function getAccessToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(ACCESS_COOKIE)?.value ?? null;
}

export async function getRefreshToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(REFRESH_COOKIE)?.value ?? null;
}
