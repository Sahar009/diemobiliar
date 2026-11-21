import { connection } from "next/server";
import { ok, fail, ApiError } from "@/lib/api";
import { rotateRefreshSession, serializeUser } from "@/services/auth.service";
import { getRefreshToken, setAuthCookies, clearAuthCookies } from "@/lib/auth/cookies";
import { rateLimit, clientIp } from "@/lib/rate-limit";

export async function POST(request: Request) {
  await connection();
  try {
    rateLimit(`refresh:${clientIp(request)}`);
    const refreshToken = await getRefreshToken();
    if (!refreshToken) {
      await clearAuthCookies();
      throw new ApiError(401, "NO_REFRESH_TOKEN", "No refresh token");
    }
    const { user, accessToken, refreshToken: newRefresh } = await rotateRefreshSession(
      refreshToken,
      request.headers.get("user-agent") ?? undefined,
      clientIp(request)
    );
    await setAuthCookies(accessToken, newRefresh);
    return ok(serializeUser(user), "Token refreshed");
  } catch (error) {
    await clearAuthCookies();
    return fail(error);
  }
}
