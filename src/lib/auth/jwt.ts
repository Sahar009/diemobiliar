import jwt from "jsonwebtoken";
import { getEnv } from "@/lib/env";

export type TokenType = "access" | "refresh";

export type AccessTokenPayload = {
  sub: string; // user id
  sid: string; // session id
  type: "access";
  iat?: number;
  exp?: number;
};

export type RefreshTokenPayload = {
  sub: string;
  sid: string;
  type: "refresh";
  iat?: number;
  exp?: number;
};

function parseTtl(ttl: string): number {
  const match = /^(\d+)([smhd])$/.exec(ttl);
  if (!match) return 900;
  const n = parseInt(match[1], 10);
  const unit = match[2];
  const mult = { s: 1, m: 60, h: 3600, d: 86400 }[unit as "s" | "m" | "h" | "d"];
  return n * mult;
}

export function tokenTtlSeconds(type: TokenType): number {
  const env = getEnv();
  return parseTtl(type === "access" ? env.JWT_ACCESS_TTL : env.JWT_REFRESH_TTL);
}

export function signAccessToken(userId: string, sessionId: string): string {
  const env = getEnv();
  return jwt.sign({ sub: userId, sid: sessionId, type: "access" }, env.JWT_ACCESS_SECRET, {
    expiresIn: parseTtl(env.JWT_ACCESS_TTL),
  });
}

export function signRefreshToken(userId: string, sessionId: string): string {
  const env = getEnv();
  return jwt.sign({ sub: userId, sid: sessionId, type: "refresh" }, env.JWT_REFRESH_SECRET, {
    expiresIn: parseTtl(env.JWT_REFRESH_TTL),
  });
}

export function verifyAccessToken(token: string): AccessTokenPayload | null {
  try {
    const payload = jwt.verify(token, getEnv().JWT_ACCESS_SECRET) as AccessTokenPayload;
    if (payload.type !== "access") return null;
    return payload;
  } catch {
    return null;
  }
}

export function verifyRefreshToken(token: string): RefreshTokenPayload | null {
  try {
    const payload = jwt.verify(token, getEnv().JWT_REFRESH_SECRET) as RefreshTokenPayload;
    if (payload.type !== "refresh") return null;
    return payload;
  } catch {
    return null;
  }
}
