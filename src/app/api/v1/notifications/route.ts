import { connection } from "next/server";
import { ok, fail, ApiError } from "@/lib/api";
import { getCurrentUser } from "@/services/auth.service";
import { prisma } from "@/lib/prisma";

// GET /api/v1/notifications — unread count + latest items (used by the topbar bell).
export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Authentication required");
    const [unread, recent] = await Promise.all([
      prisma.notification.count({ where: { userId: user.id, isRead: false } }),
      prisma.notification.findMany({
        where: { userId: user.id },
        orderBy: { createdAt: "desc" },
        take: 8,
        select: { id: true, type: true, title: true, body: true, link: true, isRead: true, createdAt: true },
      }),
    ]);
    return ok({ unread, recent });
  } catch (error) {
    return fail(error);
  }
}

// POST /api/v1/notifications — mark notifications read.
// Body: { id?: string } — omit id to mark all as read.
export async function POST(request: Request) {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Authentication required");

    const body = (await request.json().catch(() => ({}))) as { id?: string };
    if (body.id) {
      await prisma.notification.updateMany({
        where: { id: body.id, userId: user.id },
        data: { isRead: true, readAt: new Date() },
      });
    } else {
      await prisma.notification.updateMany({
        where: { userId: user.id, isRead: false },
        data: { isRead: true, readAt: new Date() },
      });
    }
    return ok(null, "Marked as read");
  } catch (error) {
    return fail(error);
  }
}
