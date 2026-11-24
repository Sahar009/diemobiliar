import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Download, FileText } from "lucide-react";
import { getCurrentUser } from "@/services/auth.service";
import { getUserApplication } from "@/services/application.service";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api";
import { APP_TYPE_LABELS, DOC_KIND_LABELS, DOC_STATUS_META, applicationTypeOf } from "@/lib/application-types";
import { Badge } from "@/components/ui/badge";
import { ApplicationActions } from "@/components/dashboard/application-actions";
import { cn } from "@/lib/utils";

export const metadata = { title: "Application details" };
export const instant = false;

const statusVariant: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
  DRAFT: "outline",
  SUBMITTED: "default",
  IN_REVIEW: "default",
  INFORMATION_REQUESTED: "secondary",
  APPROVED: "secondary",
  ISSUED: "secondary",
  REJECTED: "destructive",
  CANCELLED: "outline",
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

// camelCase / snake_case → "Nice Label"
function labelize(key: string) {
  const last = key.split(".").pop() ?? key;
  return last
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatValue(v: unknown): string {
  if (v == null) return "—";
  if (typeof v === "boolean") return v ? "Yes" : "No";
  if (typeof v === "number") return String(v);
  if (typeof v === "string") {
    const d = Date.parse(v);
    return /^\d{4}-\d{2}-\d{2}T/.test(v) && !Number.isNaN(d)
      ? new Date(d).toLocaleDateString("en-CH")
      : v;
  }
  if (Array.isArray(v)) return v.map(formatValue).join(", ");
  return JSON.stringify(v);
}

// Flatten nested JSON into "a.b.c" leaf rows, one level of indentation.
function flatten(obj: Record<string, unknown>, prefix = ""): [string, unknown][] {
  return Object.entries(obj).flatMap(([k, v]) => {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) {
      return flatten(v as Record<string, unknown>, key);
    }
    return [[key, v]];
  });
}

const date = (d: Date | null | undefined) => (d ? new Date(d).toLocaleDateString("en-CH") : null);

export default async function ApplicationDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const { id } = await params;

  let app;
  try {
    app = await getUserApplication(user.id, id);
  } catch (e) {
    if (e instanceof ApiError) notFound();
    throw e;
  }

  const [documents, policy] = await Promise.all([
    prisma.document.findMany({
      where: { entityType: "APPLICATION", entityId: app.id },
      orderBy: { createdAt: "desc" },
    }),
    prisma.policy.findUnique({ where: { applicationId: app.id } }),
  ]);

  const data = (app.data ?? {}) as Record<string, unknown>;
  const type = applicationTypeOf(app.data);
  const title = app.product?.name ?? APP_TYPE_LABELS[type];
  const premium = data.annualPremium != null ? Number(data.annualPremium) : null;
  const monthly = data.monthlyPremium != null ? Number(data.monthlyPremium) : null;

  // Internal keys already surfaced in the header/details sections.
  const INTERNAL = new Set(["type", "quoteReference", "annualPremium", "monthlyPremium", "billingFrequency"]);
  const dataRows = flatten(Object.fromEntries(Object.entries(data).filter(([k]) => !INTERNAL.has(k))));

  return (
    <div className="space-y-5">
      <Link href="/dashboard/applications" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#c01420] hover:underline">
        <ArrowLeft className="h-4 w-4" /> Back to applications
      </Link>

      {/* Header */}
      <section className="doc-item flex flex-wrap items-start justify-between gap-4 rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold tracking-tight">{title}</h2>
            <Badge variant={statusVariant[app.status] ?? "outline"}>{app.status.replaceAll("_", " ")}</Badge>
          </div>
          <p className="mt-1 font-mono text-sm text-muted-foreground">{app.reference}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            Created {date(app.createdAt)}
            {app.submittedAt ? ` · submitted ${date(app.submittedAt)}` : ""}
            {policy ? ` · policy ${policy.policyNumber}` : ""}
          </p>
        </div>
        <div className="flex flex-col items-end gap-3">
          {premium != null && (
            <p className="text-xl font-bold">
              CHF {premium.toFixed(2)}
              <span className="text-sm font-normal text-muted-foreground">/yr</span>
            </p>
          )}
          {monthly != null && (
            <p className="-mt-2 text-sm text-muted-foreground">CHF {monthly.toFixed(2)}/mo</p>
          )}
          <ApplicationActions applicationId={app.id} status={app.status} />
        </div>
      </section>

      {/* Reviewer feedback */}
      {(app.rejectionReason || app.infoRequest) && (
        <section className={cn(
          "doc-item rounded-2xl border p-5 shadow-sm",
          app.rejectionReason ? "border-red-100 bg-red-50/40" : "border-amber-100 bg-amber-50/40"
        )}>
          <h3 className={cn("border-l-4 pl-3 text-base font-bold", app.rejectionReason ? "border-red-600" : "border-amber-500")}>
            {app.rejectionReason ? "Rejection reason" : "Information requested"}
          </h3>
          <p className="mt-2 pl-3 text-sm">{app.rejectionReason ?? app.infoRequest}</p>
        </section>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Details */}
        <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
          <h3 className="border-l-4 border-[#c01420] pl-3 text-base font-bold">Details</h3>
          <div className="mt-2 divide-y divide-neutral-50">
            <Row label="Type" value={APP_TYPE_LABELS[type]} />
            <Row label="Product" value={app.product?.name} />
            <Row label="Category" value={app.product?.category.name} />
            <Row label="Quote" value={app.quote?.reference ?? (data.quoteReference as string | undefined)} />
            <Row label="Billing" value={(data.billingFrequency as string | undefined)?.replaceAll("_", " ")} />
            <Row label="Annual premium" value={premium != null ? `CHF ${premium.toFixed(2)}` : null} />
            <Row label="Monthly premium" value={monthly != null ? `CHF ${monthly.toFixed(2)}` : null} />
            <Row label="Submitted" value={date(app.submittedAt)} />
            <Row label="Reviewed" value={date(app.reviewedAt)} />
            <Row label="Decided" value={date(app.decidedAt)} />
          </div>
        </section>

        {/* Timeline */}
        <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
          <h3 className="border-l-4 border-[#c01420] pl-3 text-base font-bold">History</h3>
          {app.events.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No events yet.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {app.events.map((ev) => (
                <li key={ev.id} className="flex gap-3">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#c01420]" aria-hidden />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold">
                      {ev.action.replaceAll("_", " ")}
                      {ev.fromStatus || ev.toStatus
                        ? ` · ${[ev.fromStatus, ev.toStatus].filter(Boolean).map((s) => s!.replaceAll("_", " ")).join(" → ")}`
                        : ""}
                    </p>
                    {ev.note && <p className="text-xs text-muted-foreground">{ev.note}</p>}
                    <p className="text-xs text-neutral-400">{new Date(ev.createdAt).toLocaleString("en-CH")}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        {/* Applicant data */}
        <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between gap-3">
            <h3 className="border-l-4 border-[#c01420] pl-3 text-base font-bold">Application data</h3>
            {app.status === "DRAFT" && (
              <Link href={`/apply?app=${app.id}`} className="inline-flex items-center gap-1.5 rounded-md border border-neutral-200 px-3 py-1.5 text-xs font-semibold text-[#c01420] transition-colors hover:bg-[#c01420]/5">
                Edit information
              </Link>
            )}
          </div>
          {dataRows.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No additional data recorded.</p>
          ) : (
            <div className="mt-2 divide-y divide-neutral-50">
              {dataRows.map(([key, value]) => (
                <Row key={key} label={labelize(key)} value={formatValue(value)} />
              ))}
            </div>
          )}
        </section>

        {/* Documents */}
        <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
          <h3 className="border-l-4 border-[#c01420] pl-3 text-base font-bold">
            Documents ({documents.length})
          </h3>
          {documents.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No documents attached.</p>
          ) : (
            <ul className="mt-3 divide-y divide-neutral-50">
              {documents.map((d) => {
                const meta = DOC_STATUS_META[d.status as keyof typeof DOC_STATUS_META];
                return (
                  <li key={d.id} className="flex items-center gap-3 py-2.5">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-neutral-100">
                      {d.mimeType.startsWith("image/") ? (
                        // eslint-disable-next-line @next/next/no-img-element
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
                        {d.fileName}
                        {meta ? ` · ${meta.label}` : ""}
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
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
