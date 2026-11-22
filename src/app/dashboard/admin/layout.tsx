import { redirect } from "next/navigation";
import { connection } from "next/server";
import { getCurrentUser, getUserRoleNames, isStaff } from "@/services/auth.service";
import { AdminNav } from "@/components/dashboard/admin-nav";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  if (!isStaff(user)) redirect("/dashboard");

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin console</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Signed in as {user.firstName} {user.lastName} — staff area.
        </p>
      </div>
      <AdminNav showUsers={getUserRoleNames(user).includes("SUPER_ADMIN")} />
      {children}
    </div>
  );
}
