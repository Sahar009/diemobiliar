import { connection } from "next/server";
import { ok, fail, ApiError } from "@/lib/api";
import { getCurrentUser, listUserSessions, revokeSession } from "@/services/auth.service";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Authentication required");
    const sessions = await listUserSessions(user.id);
    return ok(sessions);
  } catch (error) {
    return fail(error);
  }
}

export async function DELETE(request: Request) {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Authentication required");
    const { sessionId } = await request.json();
    if (!sessionId) throw new ApiError(400, "VALIDATION_ERROR", "sessionId is required");
    const session = await prisma.session.findUnique({ where: { id: sessionId } });
    if (!session || session.userId !== user.id) throw new ApiError(404, "NOT_FOUND", "Session not found");
    await revokeSession(sessionId);
    return ok(null, "Session revoked");
  } catch (error) {
    return fail(error);
  }
}
