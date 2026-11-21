import { connection } from "next/server";
import { ok, fail } from "@/lib/api";
import { getCurrentUser, revokeAllUserSessions } from "@/services/auth.service";
import { clearAuthCookies } from "@/lib/auth/cookies";

export async function POST() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (user) await revokeAllUserSessions(user.id);
    await clearAuthCookies();
    return ok(null, "All sessions revoked");
  } catch (error) {
    return fail(error);
  }
}
