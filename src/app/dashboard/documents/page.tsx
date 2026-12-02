import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight, FileCheck, FileClock, FileX2, FolderOpen } from "lucide-react";
import { getCurrentUser } from "@/services/auth.service";
import { listUserApplications } from "@/services/application.service";
import { prisma } from "@/lib/prisma";
import {
  APP_TYPE_LABELS, DOC_CHECKLISTS, DOC_KIND_LABELS, DOC_STATUS_META,
  applicationTypeOf, type DocStatus,
} from "@/lib/application-types";
import { buttonVariants } from "@/components/ui/button";
import { DocRing } from "@/components/dashboard/doc-ring";
import { DocList } from "@/components/dashboard/doc-list";
import { cn } from "@/lib/utils";

export const metadata = { title: "Documents" };
export const instant = false;

export default async function DocumentsPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const [applications, documents] = await Promise.all([
    listUserApplications(user.id),
    prisma.document.findMany({
      where: { userId: user.id, entityType: { not: "MESSAGE" } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  const appMap = new Map(applications.map((a) => [a.id, a]));

  // Checklist progress across all applications (filled slots / total slots).
  let filled = 0;
  let total = 0;
  const docStatusCounts = { IN_REVIEW: 0, VERIFIED: 0, NOT_VERIFIED: 0 };
  for (const d of documents) {
    const s = (d.status ?? "IN_REVIEW") as DocStatus;
    if (s in docStatusCounts) docStatusCounts[s]++;
  }
  for (const a of applications) {
    const checklist = DOC_CHECKLISTS[applicationTypeOf(a.data)];
    const kinds = new Set(documents.filter((d) => d.entityType === "APPLICATION" && d.entityId === a.id).map((d) => d.kind));
    total += checklist.length;
    filled += checklist.filter((s) => kinds.has(s.kind)).length;
  }
  const pct = total ? Math.round((filled / total) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My documents</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Everything you've uploaded, grouped by application with its review status.
          </p>
        </div>
        <Link href="/apply" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          Upload more
        </Link>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-4">
        {/* Progress card */}
        <section className="doc-item flex flex-col items-center justify-center rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
          <DocRing pct={pct} size={120} />
          <p className="mt-3 text-sm font-bold">
            {filled} of {total} checklist items
          </p>
          <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[11px] font-medium text-muted-foreground">
            <span className="inline-flex items-center gap-1"><FileCheck className="h-3.5 w-3.5 text-green-600" /> {docStatusCounts.VERIFIED} verified</span>
            <span className="inline-flex items-center gap-1"><FileClock className="h-3.5 w-3.5 text-amber-600" /> {docStatusCounts.IN_REVIEW} in review</span>
            <span className="inline-flex items-center gap-1"><FileX2 className="h-3.5 w-3.5 text-red-600" /> {docStatusCounts.NOT_VERIFIED} not verified</span>
          </div>
        </section>

        {/* Document list */}
        <section className="rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm lg:col-span-3">
          <h2 className="border-l-4 border-[#c01420] pl-3 text-lg font-bold">All documents</h2>
          {documents.length === 0 ? (
            <div className="py-10 text-center">
              <FolderOpen className="mx-auto h-8 w-8 text-neutral-300" />
              <p className="mt-3 text-sm text-muted-foreground">No documents uploaded yet.</p>
              <Link href="/apply" className="mt-2 inline-block text-sm font-medium text-brand hover:underline">
                Start an application to upload documents →
              </Link>
            </div>
          ) : (
            <DocList
              items={documents.map((d) => {
                const app = d.entityType === "APPLICATION" ? appMap.get(d.entityId) : undefined;
                return {
                  id: d.id,
                  fileName: d.fileName,
                  url: d.storagePath,
                  kindLabel: DOC_KIND_LABELS[d.kind ?? ""] ?? "Document",
                  status: ((d.status ?? "IN_REVIEW") as DocStatus),
                  locked: d.locked,
                  mimeType: d.mimeType,
                  appLabel: app ? `${APP_TYPE_LABELS[applicationTypeOf(app.data)]} ${app.reference}` : null,
                  date: d.createdAt.toISOString().slice(0, 10),
                };
              })}
            />
          )}
          <p className="mt-4 flex items-center gap-1 border-t border-neutral-100 pt-4 text-xs text-muted-foreground">
            <ArrowRight className="h-3.5 w-3.5" />
            Upload or remove files inside an application draft — go to <Link href="/dashboard/applications" className="font-medium text-brand hover:underline">My applications</Link>.
          </p>
        </section>
      </div>
    </div>
  );
}
