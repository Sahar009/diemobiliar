import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser, isStaff } from "@/services/auth.service";
import { prisma } from "@/lib/prisma";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const unreadNotifications = await prisma.notification.count({
    where: { userId: user.id, isRead: false },
  });

  return (
    <DashboardShell
      userName={`${user.firstName} ${user.lastName}`}
      userEmail={user.email}
      userAvatar={user.avatarUrl}
      userIsStaff={isStaff(user)}
      unreadNotifications={unreadNotifications}
    >
      {children}
    </DashboardShell>
  );
}
