import { z } from "zod";
import { connection } from "next/server";
import { ok, fail } from "@/lib/api";
import { registerUser, serializeUser } from "@/services/auth.service";
import { notifyUser } from "@/services/notification.service";
import { rateLimit, clientIp } from "@/lib/rate-limit";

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
