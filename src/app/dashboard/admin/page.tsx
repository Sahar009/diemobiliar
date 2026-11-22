import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight, ClipboardCheck, FileCheck2, MessageSquare, Users } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { APP_TYPE_LABELS, applicationTypeOf } from "@/lib/application-types";
import { cn } from "@/lib/utils";

export const metadata = { title: "Admin" };
export const instant = false;

export default async function AdminOverviewPage() {
  await connection();

  const [users, customers, pendingDocs, openConvos, appsByStatus, recent] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { roles: { some: { role: { name: "CUSTOMER" } } } } }),
    prisma.document.count({ where: { status: "IN_REVIEW" } }),
    prisma.conversation.count({ where: { status: "OPEN" } }),
    prisma.application.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.application.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      include: { user: { select: { firstName: true, lastName: true } }, product: { select: { name: true } } },
    }),
  ]);

  const submitted = appsByStatus.find((g) => g.status === "SUBMITTED")?._count._all ?? 0;
  const inReview = appsByStatus.find((g) => g.status === "IN_REVIEW")?._count._all ?? 0;

  const cards = [
    { label: "Customers", value: customers, sub: `${users} total accounts`, icon: Users, href: "/dashboard/admin/users" },
    { label: "Awaiting review", value: submitted + inReview, sub: "submitted + in-review applications", icon: ClipboardCheck, href: "/dashboard/admin/applications" },
    { label: "Docs to verify", value: pendingDocs, sub: "documents in review queue", icon: FileCheck2, href: "/dashboard/admin/documents" },
    { label: "Open conversations", value: openConvos, sub: "threads needing attention", icon: MessageSquare, href: "/dashboard/admin/messages" },
  ];

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c, i) => (
          <Link
            key={c.label}
            href={c.href}
            className="doc-item group rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
            style={{ animationDelay: `${i * 50}ms` }}
          >
            <div className="flex items-center justify-between">
              <c.icon className="h-5 w-5 text-[#c01420]" />
              <ArrowRight className="h-4 w-4 text-neutral-300 transition-transform group-hover:translate-x-0.5" />
            </div>
            <p className="mt-3 text-3xl font-bold">{c.value}</p>
            <p className="mt-0.5 text-sm font-semibold">{c.label}</p>
            <p className="text-xs text-muted-foreground">{c.sub}</p>
          </Link>
        ))}
      </div>

      <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between pb-3">
          <h2 className="border-l-4 border-[#c01420] pl-3 text-lg font-bold">Latest applications</h2>
          <Link href="/dashboard/admin/applications" className="text-xs font-semibold text-[#c01420] hover:underline">
            View all
          </Link>
        </div>
        {recent.length === 0 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">No applications yet.</p>
        ) : (
          <ul className="divide-y divide-neutral-50">
            {recent.map((a) => (
              <li key={a.id} className="flex items-center gap-4 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">
                    <span className="font-mono text-xs">{a.reference}</span> — {a.user.firstName} {a.user.lastName}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {a.product?.name ?? APP_TYPE_LABELS[applicationTypeOf(a.data)]} · {new Date(a.createdAt).toLocaleDateString("en-CH")}
                  </p>
                </div>
                <span className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                  ["APPROVED", "ISSUED"].includes(a.status) ? "bg-green-50 text-green-700"
                  : a.status === "REJECTED" ? "bg-red-50 text-red-700"
                  : a.status === "DRAFT" ? "bg-neutral-100 text-neutral-500"
                  : "bg-amber-50 text-amber-700"
                )}>
                  {a.status.replaceAll("_", " ")}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
