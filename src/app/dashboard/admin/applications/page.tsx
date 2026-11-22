import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { APP_TYPE_LABELS, applicationTypeOf } from "@/lib/application-types";
import { AdminAppsTable } from "@/components/dashboard/admin-apps-table";

export const metadata = { title: "Admin · Applications" };
export const instant = false;

export default async function AdminApplicationsPage() {
  await connection();

  const apps = await prisma.application.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 100,
    include: {
      user: { select: { firstName: true, lastName: true, email: true } },
      product: { select: { name: true } },
    },
  });

  return (
    <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <h2 className="border-l-4 border-[#c01420] pl-3 text-lg font-bold">All applications</h2>
      <p className="mt-1 pl-3 text-xs text-muted-foreground">
        Move an application to a new status — the customer is notified automatically.
      </p>
      <div className="mt-4">
        <AdminAppsTable
          rows={apps.map((a) => ({
            id: a.id,
            reference: a.reference,
            type: APP_TYPE_LABELS[applicationTypeOf(a.data)],
            status: a.status,
            product: a.product?.name ?? null,
            customer: `${a.user.firstName} ${a.user.lastName}`.trim(),
            email: a.user.email,
            createdAt: a.createdAt.toISOString(),
          }))}
        />
      </div>
    </section>
  );
}
