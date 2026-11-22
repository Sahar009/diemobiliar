import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import {
  ArrowRight, ChevronRight, ClipboardList, FilePlus2, FileText, Headset,
  BellRing, Info, Upload, Wallet, Clock3,
} from "lucide-react";
import { getCurrentUser } from "@/services/auth.service";
import { listUserQuotes } from "@/services/quote-engine.service";
import { listUserApplications } from "@/services/application.service";
import { prisma } from "@/lib/prisma";
import { DOC_CHECKLISTS, applicationTypeOf } from "@/lib/application-types";
import { DocRing } from "@/components/dashboard/doc-ring";
import { cn } from "@/lib/utils";

export const metadata = { title: "Dashboard" };
export const instant = false;

const statusStyles: Record<string, string> = {
  DRAFT: "bg-neutral-100 text-neutral-500",
  SUBMITTED: "bg-amber-100 text-amber-700",
  IN_REVIEW: "bg-amber-100 text-amber-700",
  INFORMATION_REQUESTED: "bg-orange-100 text-orange-700",
  APPROVED: "bg-green-100 text-green-700",
  ISSUED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-600",
  CANCELLED: "bg-neutral-100 text-neutral-500",
};

function timeAgo(date: Date) {
  const s = Math.floor((Date.now() - date.getTime()) / 1000);
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default async function DashboardPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [quotes, applications, notifications, documents] = await Promise.all([
    listUserQuotes(user.id),
    listUserApplications(user.id),
    prisma.notification.findMany({
      where: { userId: user.id },
      orderBy: { createdAt: "desc" },
      take: 4,
    }),
    prisma.document.findMany({ where: { userId: user.id } }),
  ]);

  const activeQuotes = quotes.filter((q) => q.status === "ACTIVE").length;
  const openApps = applications.filter((a) =>
    ["SUBMITTED", "IN_REVIEW", "INFORMATION_REQUESTED"].includes(a.status)
  ).length;
  const draftApps = applications.filter((a) => a.status === "DRAFT").length;
  const recent = applications.slice(0, 3);

  // Document checklist fill across all applications.
  let docFilled = 0;
  let docTotal = 0;
  const verifiedDocs = documents.filter((d) => d.status === "VERIFIED").length;
  for (const a of applications) {
    const checklist = DOC_CHECKLISTS[applicationTypeOf(a.data)];
    const kinds = new Set(
      documents.filter((d) => d.entityType === "APPLICATION" && d.entityId === a.id).map((d) => d.kind)
    );
    docTotal += checklist.length;
    docFilled += checklist.filter((s) => kinds.has(s.kind)).length;
  }
  const docPct = docTotal ? Math.round((docFilled / docTotal) * 100) : 0;

  const stats = [
    { label: "Active Quotes", value: String(activeQuotes), icon: FileText, iconCls: "bg-rose-50 text-brand", href: "/dashboard/quotes", cta: "View All" },
    { label: "Applications In Review", value: String(openApps), icon: Clock3, iconCls: "bg-amber-50 text-amber-500", href: "/dashboard/applications", cta: "View Details" },
    { label: "Pending Action", value: String(draftApps), icon: ClipboardList, iconCls: "bg-green-50 text-green-600", href: "/dashboard/applications", cta: "View Tasks" },
    { label: "Wallet Balance", value: `$${(user.balanceCents / 100).toFixed(2)}`, icon: Wallet, iconCls: "bg-fuchsia-50 text-fuchsia-600", href: "/dashboard", cta: "Account Credit" },
  ];

  const quickActions = [
    { label: "Start a New Quote", icon: FilePlus2, href: "/insurance-finder" },
    { label: "Upload Documents", icon: Upload, href: "/apply" },
    { label: "Contact Support", icon: Headset, href: "/contact" },
    { label: "Track Status", icon: ClipboardList, href: "/dashboard/applications" },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      {/* Hero banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#c01420] via-[#d92331] to-[#8f0d15] text-white shadow-lg">
        <div className="relative z-10 px-7 py-11 sm:px-10 sm:w-[62%]">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Welcome back, {user.firstName}!</h1>
          <p className="mt-3 max-w-md text-sm leading-relaxed text-white/90 sm:text-base">
            Track your applications, manage your insurance documents, and get the support you need - all in one place.
          </p>
          <Link
            href="/insurance-finder"
            className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-[#c01420] shadow transition-colors hover:bg-neutral-100"
          >
            Start a New Quote <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        {/* Desk image on the right with a soft red fade */}
        <img
          src="/Last%20Will%20and%20Testament%20on%20Desk.png"
          alt=""
          aria-hidden
          className="absolute inset-y-0 right-0 hidden w-[46%] object-cover sm:block"
        />
        <div className="absolute inset-y-0 right-0 hidden w-[46%] bg-gradient-to-r from-[#d92331] via-[#d92331]/40 to-transparent sm:block" />
        <div className="absolute -right-20 top-1/2 hidden h-[140%] w-[55%] -translate-y-1/2 rounded-[50%] border-[3rem] border-white/10 sm:block" />
      </section>

      {/* Stat cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className="group rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <div className="flex items-center gap-4">
              <span className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", s.iconCls)}>
                <s.icon className="h-6 w-6" />
              </span>
              <span className="text-3xl font-bold tracking-tight">{s.value}</span>
            </div>
            <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
            <p className="mt-3 flex items-center gap-1 text-sm font-semibold text-[#c01420]">
              {s.cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </p>
          </Link>
        ))}
      </section>

      <div className="grid gap-5 lg:grid-cols-5">
        {/* Your applications */}
        <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="border-l-4 border-[#c01420] pl-3 text-lg font-bold">Your Applications</h2>
            <Link href="/dashboard/applications" className="flex items-center gap-1 text-sm font-semibold text-[#c01420] hover:underline">
              View All <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">
              No applications yet — start from a saved quote.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-100">
              {recent.map((a) => (
                <li key={a.id}>
                  <Link href="/dashboard/applications" className="group flex items-center gap-4 rounded-lg px-2 py-3.5 transition-colors hover:bg-neutral-50">
                    <span className={cn("rounded-full px-3 py-1 text-xs font-semibold", statusStyles[a.status] ?? "bg-neutral-100")}>
                      {a.status.replaceAll("_", " ")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-bold">{a.reference}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {a.product?.name ?? (((a.data as { type?: string } | null)?.type ?? "").replaceAll("_", " ").toLowerCase() || "Application")}
                      </span>
                    </span>
                    <span className="text-sm text-muted-foreground">
                      {new Date(a.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                    </span>
                    <ChevronRight className="h-5 w-5 shrink-0 text-[#c01420] transition-transform group-hover:translate-x-0.5" />
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Quick actions + document progress */}
        <div className="flex flex-col gap-5 lg:col-span-2">
          <section className="rounded-2xl border border-rose-100 bg-rose-50/70 p-5 shadow-sm">
            <h2 className="border-l-4 border-[#c01420] pl-3 text-lg font-bold">Quick Actions</h2>
            <div className="mt-5 grid grid-cols-4 gap-2.5">
              {quickActions.map((q) => (
                <Link
                  key={q.label}
                  href={q.href}
                  className="flex flex-col items-center gap-2 rounded-xl bg-white/80 p-3.5 text-center shadow-sm transition-all hover:bg-white hover:shadow"
                >
                  <q.icon className="h-6 w-6 text-[#c01420]" />
                  <span className="text-[11px] font-semibold leading-tight text-neutral-800">{q.label}</span>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="border-l-4 border-[#c01420] pl-3 text-lg font-bold">Document Checklist</h2>
              <Link href="/dashboard/documents" className="flex items-center gap-1 text-sm font-semibold text-[#c01420] hover:underline">
                View All <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            {docTotal === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No applications yet — documents will appear here once you start one.
              </p>
            ) : (
              <div className="mt-4 flex items-center gap-5">
                <DocRing pct={docPct} size={104} />
                <div className="min-w-0">
                  <p className="text-sm font-bold">
                    {docFilled} of {docTotal} items uploaded
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {verifiedDocs} verified · {documents.length} total files
                  </p>
                  <Link
                    href="/dashboard/documents"
                    className="mt-3 inline-flex items-center gap-1 rounded-lg bg-[#c01420] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#a50f1a]"
                  >
                    Manage documents <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-5">
        {/* Recent notifications */}
        <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm lg:col-span-3">
          <div className="flex items-center justify-between">
            <h2 className="border-l-4 border-[#c01420] pl-3 text-lg font-bold">Recent Notifications</h2>
            <span className="flex items-center gap-1 text-sm font-semibold text-[#c01420]/70">View All <ArrowRight className="h-4 w-4" /></span>
          </div>
          {notifications.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">You're all caught up.</p>
          ) : (
            <ul className="mt-4 space-y-5">
              {notifications.map((n) => (
                <li key={n.id} className="flex items-start gap-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#c01420] text-white">
                    {n.isRead ? <Info className="h-4 w-4" /> : <BellRing className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold">{n.title}</p>
                    <p className="mt-0.5 line-clamp-2 text-xs text-muted-foreground">{n.body}</p>
                  </div>
                  <span className="shrink-0 text-xs text-muted-foreground">{timeAgo(new Date(n.createdAt))}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Need help */}
        <section className="relative overflow-hidden rounded-2xl border border-rose-100 bg-gradient-to-br from-rose-100 via-rose-50 to-[#f8d7dc] shadow-sm lg:col-span-2">
          <div className="relative z-10 max-w-[58%] p-5">
            <div className="flex items-center gap-2">
              <Headset className="h-5 w-5 text-neutral-700" />
              <h2 className="text-lg font-bold">Need Help?</h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-neutral-700">
              Our support team is here to assist you with any questions or concerns.
            </p>
            <Link
              href="/contact"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#c01420] px-4 py-2 text-sm font-semibold text-white shadow transition-colors hover:bg-[#a50f1a]"
            >
              Contact Support <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <img
            src="/Smiling%20Support%20Agent%20in%20Pink%20Corporate%20Waves.png"
            alt="Support agent"
            className="absolute bottom-0 right-0 h-[115%] object-contain object-bottom"
          />
        </section>
      </div>
    </div>
  );
}
