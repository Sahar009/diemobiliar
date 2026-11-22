import { connection } from "next/server";
import { z } from "zod";
import { ok, fail, ApiError } from "@/lib/api";
import { getCurrentUser, changePassword } from "@/services/auth.service";
import { notifyUser } from "@/services/notification.service";

const schema = z.object({
  currentPassword: z.string().min(1),
  newPassword: z.string().min(8, "Password must be at least 8 characters"),
});

export async function POST(request: Request) {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Authentication required");
    const body = schema.parse(await request.json());
    await changePassword(user.id, body.currentPassword, body.newPassword);
    await notifyUser(user.id, "SYSTEM", "Password changed", "Your password was changed and all sessions were signed out. If this wasn't you, contact support.");
    return ok(null, "Password changed. Please log in again.");
  } catch (error) {
    return fail(error);
  }
}
