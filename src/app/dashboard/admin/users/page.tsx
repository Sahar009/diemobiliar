import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser, getUserRoleNames } from "@/services/auth.service";
import { prisma } from "@/lib/prisma";
import { AdminUsersTable } from "@/components/dashboard/admin-users-table";

export const metadata = { title: "Admin · Users" };
export const instant = false;

export default async function AdminUsersPage() {
  await connection();
  const me = await getCurrentUser();
  if (!me) redirect("/login");
  // Role management is strictly SUPER_ADMIN territory.
  if (!getUserRoleNames(me).includes("SUPER_ADMIN")) redirect("/dashboard/admin");

  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
    include: {
      roles: { include: { role: { select: { name: true } } } },
      _count: { select: { applications: true, documents: true } },
    },
  });

  return (
    <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <h2 className="border-l-4 border-[#c01420] pl-3 text-lg font-bold">Users</h2>
      <p className="mt-1 pl-3 text-xs text-muted-foreground">
        Super admin only — click Edit on a user's roles to change their access level.
      </p>
      <div className="mt-4">
        <AdminUsersTable
          canEditRoles
          currentUserId={me.id}
          rows={users.map((u) => ({
            id: u.id,
            name: `${u.firstName} ${u.lastName}`.trim(),
            email: u.email,
            avatarUrl: u.avatarUrl,
            initials: `${u.firstName[0] ?? ""}${u.lastName[0] ?? ""}`.toUpperCase(),
            roles: u.roles.map((r) => r.role.name),
            applications: u._count.applications,
            joinedAt: u.createdAt.toISOString(),
            status: u.status,
          }))}
        />
      </div>
    </section>
  );
}
