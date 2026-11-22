import { connection } from "next/server";
import { NextResponse } from "next/server";
import { hashToken } from "@/lib/auth/cookies";
import { getEnv } from "@/lib/env";
import { prisma } from "@/lib/prisma";

// GET /api/v1/auth/verify-email?token=... — link target of the registration email.
// Marks the user emailVerifiedAt + ACTIVE, then redirects to login.
export async function GET(request: Request) {
  await connection();
  const env = getEnv();
  const base = env.APP_URL.replace(/\/$/, "");
  const redirectTo = (status: "verified" | "invalid") =>
    NextResponse.redirect(`${base}/login?verify=${status}`);

  const raw = new URL(request.url).searchParams.get("token");
  if (!raw) return redirectTo("invalid");

  const record = await prisma.authToken.findUnique({
    where: { tokenHash: hashToken(raw) },
  });

  const valid =
    record &&
    record.type === "EMAIL_VERIFICATION" &&
    !record.usedAt &&
    record.expiresAt > new Date();

  if (!valid || !record) return redirectTo("invalid");

  await prisma.$transaction([
    prisma.authToken.update({ where: { id: record.id }, data: { usedAt: new Date() } }),
    prisma.user.update({ where: { id: record.userId }, data: { emailVerifiedAt: new Date() } }),
    prisma.user.updateMany({
      where: { id: record.userId, status: "PENDING_VERIFICATION" },
      data: { status: "ACTIVE" },
    }),
  ]);

  return redirectTo("verified");
}
