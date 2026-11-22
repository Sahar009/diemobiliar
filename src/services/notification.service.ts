import { prisma } from "@/lib/prisma";
import type { NotificationType } from "@prisma/client";

// Fire-and-forget-safe notification helper: never throws, so callers can
// await it inline without risking their main response on a notification write.
export async function notifyUser(
  userId: string,
  type: NotificationType,
  title: string,
  body: string,
  link?: string
) {
  try {
    await prisma.notification.create({
      data: { userId, type, title, body, link },
    });
  } catch (error) {
    console.error("notifyUser failed:", error);
  }
}
