import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Download, FileText, ShieldCheck } from "lucide-react";
import { getCurrentUser, getUserRoleNames, isStaff } from "@/services/auth.service";
import { prisma } from "@/lib/prisma";
import { APP_TYPE_LABELS, DOC_KIND_LABELS, applicationTypeOf } from "@/lib/application-types";
import { AdminCreditForm } from "@/components/dashboard/admin-credit-form";
import { cn } from "@/lib/utils";

export const metadata = { title: "Admin · User detail" };
export const instant = false;

const STATUS_STYLE: Record<string, string> = {
  ACTIVE: "bg-green-50 text-green-700",
  PENDING_VERIFICATION: "bg-amber-50 text-amber-700",
  SUSPENDED: "bg-orange-50 text-orange-700",
  DISABLED: "bg-red-50 text-red-700",
};

// Cloudinary flag that forces a file download instead of inline view.
const dl = (url: string) =>
  url.includes("/upload/") ? url.replace("/upload/", "/upload/fl_attachment/") : url;

function Row({ label, value }: { label: string; value: string | null | undefined }) {
  return (
    <div className="flex justify-between gap-4 py-2">
      <span className="text-xs font-semibold uppercase tracking-wide text-neutral-400">{label}</span>
      <span className="text-right text-sm font-medium">{value || "—"}</span>
    </div>
  );
}

export default async function AdminUserDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const me = await getCurrentUser();
  if (!me || !isStaff(me)) redirect("/dashboard");
  const canCredit = getUserRoleNames(me).some((r) => r === "ADMIN" || r === "SUPER_ADMIN");
  const { id } = await params;

  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      roles: { include: { role: { select: { name: true } } } },
      applications: { orderBy: { createdAt: "desc" }, include: { product: { select: { name: true } } } },
      quotes: { orderBy: { createdAt: "desc" }, take: 10, include: { product: { select: { name: true } } } },
      _count: { select: { notifications: true, conversations: true, messages: true } },
    },
  });
  if (!user) notFound();

  const documents = await prisma.document.findMany({
    where: { userId: id },
    orderBy: { createdAt: "desc" },
  });

  const name = `${user.firstName} ${user.lastName}`.trim();
  const address = [user.addressLine1, user.addressLine2].filter(Boolean).join(", ");

  return (
    <div className="space-y-5">
      <Link href="/dashboard/admin/users" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#c01420] hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to users
      </Link>

      {/* Header */}
      <section className="doc-item flex flex-wrap items-center gap-4 rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#d92331] to-[#8f0d15] text-xl font-bold text-white">
          {user.avatarUrl ? (
            <img src={user.avatarUrl} alt="" className="h-full w-full object-cover" />
          ) : (
            `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase()
          )}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-xl font-bold tracking-tight">{name}</h2>
          <p className="text-sm text-muted-foreground">{user.email}</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {user.roles.map((r) => (
              <span key={r.role.name} className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2.5 py-0.5 text-[10px] font-bold uppercase">
                <ShieldCheck className="h-3 w-3" /> {r.role.name.replaceAll("_", " ")}
              </span>
            ))}
          </div>
        </div>
        <span className={cn("rounded-full px-3 py-1 text-xs font-bold uppercase", STATUS_STYLE[user.status] ?? "bg-neutral-100")}>
          {user.status.replaceAll("_", " ")}
        </span>
      </section>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Personal details */}
        <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
          <h3 className="border-l-4 border-[#c01420] pl-3 text-base font-bold">Personal details</h3>
          <div className="mt-2 divide-y divide-neutral-50">
            <Row label="Phone" value={user.phone} />
            <Row label="Date of birth" value={user.dateOfBirth ? new Date(user.dateOfBirth).toLocaleDateString("en-CH") : null} />
            <Row label="Address" value={address} />
            <Row label="Postal / City" value={[user.postalCode, user.city].filter(Boolean).join(" ")} />
            <Row label="Canton" value={user.canton} />
            <Row label="Country" value={user.country} />
            <Row label="Language" value={user.language} />
            <Row label="Email verified" value={user.emailVerifiedAt ? new Date(user.emailVerifiedAt).toLocaleDateString("en-CH") : "Not verified"} />
            <Row label="Last sign-in" value={user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString("en-CH") : null} />
            <Row label="Joined" value={new Date(user.createdAt).toLocaleDateString("en-CH")} />
          </div>
          {canCredit && <AdminCreditForm userId={user.id} balanceCents={user.balanceCents} />}
        </section>

        {/* Documents */}
        <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
          <h3 className="border-l-4 border-[#c01420] pl-3 text-base font-bold">
            Documents ({documents.length})
          </h3>
          {documents.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No files uploaded.</p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-50">
              {documents.map((d) => (
                <li key={d.id} className="flex items-center gap-3 py-2.5">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-100">
                    {d.mimeType.startsWith("image/") ? (
                      <img src={d.storagePath} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <FileText className="h-4 w-4 text-neutral-400" />
                    )}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">
                      {DOC_KIND_LABELS[d.kind ?? ""] ?? d.kind ?? "Document"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {d.fileName} · {d.entityType.toLowerCase()} · {d.status.replaceAll("_", " ").toLowerCase()}
                    </p>
                  </div>
                  <a
                    href={d.storagePath}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg px-2 py-1.5 text-xs font-semibold text-neutral-500 hover:bg-neutral-100"
                  >
                    View
                  </a>
                  <a
                    href={dl(d.storagePath)}
                    title={`Download ${d.fileName}`}
                    className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#c01420]/10 text-[#c01420] transition-colors hover:bg-[#c01420]/20"
                  >
                    <Download className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Applications */}
        <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
          <h3 className="border-l-4 border-[#c01420] pl-3 text-base font-bold">
            Applications ({user.applications.length})
          </h3>
          {user.applications.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No applications.</p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-50">
              {user.applications.map((a) => (
                <li key={a.id} className="flex items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs font-bold">{a.reference}</p>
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

        {/* Quotes */}
        <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
          <h3 className="border-l-4 border-[#c01420] pl-3 text-base font-bold">
            Quotes ({user.quotes.length})
          </h3>
          {user.quotes.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No quotes.</p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-50">
              {user.quotes.map((q) => (
                <li key={q.id} className="flex items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="font-mono text-xs font-bold">{q.reference}</p>
                    <p className="truncate text-xs text-muted-foreground">
                      {q.product.name} · ${Number(q.monthlyPremium).toFixed(2)}/mo · {new Date(q.createdAt).toLocaleDateString("en-CH")}
                    </p>
                  </div>
                  <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-bold uppercase">
                    {q.status.replaceAll("_", " ")}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 border-t border-neutral-100 pt-3 text-xs text-muted-foreground">
            {user._count.notifications} notifications · {user._count.conversations} conversations · {user._count.messages} messages sent
          </p>
        </section>
      </div>
    </div>
  );
}
