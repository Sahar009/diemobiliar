import { z } from "zod";
import { connection } from "next/server";
import { ok, fail } from "@/lib/api";
import { loginUser, serializeUser } from "@/services/auth.service";
import { setAuthCookies } from "@/lib/auth/cookies";
import { rateLimit, clientIp } from "@/lib/rate-limit";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(request: Request) {
  await connection();
  try {
    rateLimit(`login:${clientIp(request)}`);
    const body = schema.parse(await request.json());
    const { user, accessToken, refreshToken } = await loginUser(
      body.email,
      body.password,
      request.headers.get("user-agent") ?? undefined,
      clientIp(request)
    );
    await setAuthCookies(accessToken, refreshToken);
    return ok(serializeUser(user), "Login successful");
  } catch (error) {
    return fail(error);
  }
}
