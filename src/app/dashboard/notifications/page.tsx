import { redirect } from "next/navigation";
import { connection } from "next/server";
import { Bell } from "lucide-react";
import { getCurrentUser } from "@/services/auth.service";
import { prisma } from "@/lib/prisma";
import { NotificationList } from "@/components/dashboard/notification-list";

export const metadata = { title: "Notifications" };
export const instant = false;

export default async function NotificationsPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 50,
    }),
    prisma.notification.count({ where: { userId: user.id, isRead: false } }),
  ]);

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <Bell className="h-6 w-6 text-[#c01420]" /> Notifications
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {unreadCount > 0
              ? `${unreadCount} unread — updates about your quotes, applications and documents.`
              : "Updates about your quotes, applications and documents."}
          </p>
        </div>
        {unreadCount > 0 && (
          <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-[#c01420] px-2 text-xs font-bold text-white">
            {unreadCount}
          </span>
        )}
      </div>

      <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
        <NotificationList
          items={notifications.map((n) => ({
            id: n.id,
            type: n.type,
            title: n.title,
            body: n.body,
            link: n.link,
            isRead: n.isRead,
            createdAt: n.createdAt.toISOString(),
          }))}
        />
      </section>
    </div>
  );
}
