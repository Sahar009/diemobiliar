import { connection } from "next/server";
import { ok, fail } from "@/lib/api";
import { getCurrentUser, serializeUser } from "@/services/auth.service";

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) return ok(null, "Not authenticated");
    return ok(serializeUser(user));
  } catch (error) {
    return fail(error);
  }
}
