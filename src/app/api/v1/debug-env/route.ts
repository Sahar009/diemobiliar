import { connection } from "next/server";
import { NextResponse } from "next/server";

// TEMPORARY diagnostic — remove after env vars are fixed.
// Reports which env vars are set on the deployment WITHOUT exposing values.
export async function GET() {
  await connection();
  const pick = (k: string) => {
    const v = process.env[k];
    return v === undefined ? null : { set: true, length: v.length, first3: k.startsWith("JWT") ? "***" : v.slice(0, 3) };
  };
  return NextResponse.json({
    NODE_ENV: process.env.NODE_ENV,
    COOKIE_SECURE: pick("COOKIE_SECURE"),
    JWT_ACCESS_SECRET: pick("JWT_ACCESS_SECRET"),
    JWT_REFRESH_SECRET: pick("JWT_REFRESH_SECRET"),
    DATABASE_URL: pick("DATABASE_URL"),
    APP_URL: pick("APP_URL"),
    EMAIL_PROVIDER: pick("EMAIL_PROVIDER"),
  });
}
