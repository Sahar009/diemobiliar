import { z } from "zod";
import { connection } from "next/server";
import { randomBytes } from "crypto";
import { ok, fail } from "@/lib/api";
import { registerUser, serializeUser } from "@/services/auth.service";
import { notifyUser } from "@/services/notification.service";
import { rateLimit, clientIp } from "@/lib/rate-limit";
import { hashToken } from "@/lib/auth/cookies";
import { sendVerificationEmail } from "@/lib/mail";
import { getEnv } from "@/lib/env";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  phone: z.string().optional(),
});

export async function POST(request: Request) {
  await connection();
  try {
    rateLimit(`register:${clientIp(request)}`);
    const body = schema.parse(await request.json());
    const user = await registerUser(body);

    const rawToken = randomBytes(32).toString("base64url");
    await prisma.authToken.create({
      data: {
        userId: user.id,
        type: "EMAIL_VERIFICATION",
        tokenHash: hashToken(rawToken),
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000),
      },
    });
    const verifyUrl = `${getEnv().APP_URL.replace(/\/$/, "")}/api/v1/auth/verify-email?token=${rawToken}`;
    await sendVerificationEmail(user.email, user.firstName, verifyUrl);

    await notifyUser(
      user.id, "SYSTEM", "Welcome to Die Mobiliar",
      `Hi ${user.firstName}, your account is ready. Complete your profile to speed up future applications.`,
      "/dashboard/profile"
    );
    return ok(serializeUser(user), "Registration successful. Please verify your email.", 201);
  } catch (error) {
    return fail(error);
  }
}
