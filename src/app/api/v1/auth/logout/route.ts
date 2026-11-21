import { connection } from "next/server";
import { ok, fail } from "@/lib/api";
import { getCurrentUser, revokeSession } from "@/services/auth.service";
import { verifyAccessToken } from "@/lib/auth/jwt";
import { getAccessToken, clearAuthCookies } from "@/lib/auth/cookies";

export async function POST() {
  await connection();
  try {
    const token = await getAccessToken();
    const payload = token ? verifyAccessToken(token) : null;
    if (payload?.sid) await revokeSession(payload.sid);
    await clearAuthCookies();
    return ok(null, "Logged out");
  } catch (error) {
    return fail(error);
  }
}
