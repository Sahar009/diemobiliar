import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { DOC_KIND_LABELS } from "@/lib/application-types";
import { AdminDocsQueue } from "@/components/dashboard/admin-docs-queue";

export const metadata = { title: "Admin · Documents" };
export const instant = false;

export default async function AdminDocumentsPage() {
  await connection();

  const docs = await prisma.document.findMany({
    where: {
      entityType: { not: "MESSAGE" },
      OR: [{ kind: { not: "avatar" } }, { kind: null }],
    },
    orderBy: { createdAt: "desc" },
    take: 100,
    include: { user: { select: { firstName: true, lastName: true, email: true } } },
  });

  return (
    <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <h2 className="border-l-4 border-[#c01420] pl-3 text-lg font-bold">Document review queue</h2>
      <p className="mt-1 pl-3 text-xs text-muted-foreground">
        Click a thumbnail to inspect the file, then verify or reject — the customer is notified automatically.
      </p>
      <div className="mt-4">
        <AdminDocsQueue
          rows={docs.map((d) => ({
            id: d.id,
            fileName: d.fileName,
            kind: d.kind ?? "",
            kindLabel: DOC_KIND_LABELS[d.kind ?? ""] ?? "Document",
            status: d.status ?? "IN_REVIEW",
            locked: d.locked,
            mimeType: d.mimeType,
            url: d.storagePath,
            owner: d.user ? `${d.user.firstName} ${d.user.lastName}`.trim() : "Unknown",
            email: d.user?.email ?? "—",
            createdAt: d.createdAt.toISOString(),
          }))}
        />
      </div>
    </section>
  );
}
