import { z } from "zod";
import { connection } from "next/server";
import { ok, fail, ApiError } from "@/lib/api";
import { requireStaff } from "@/services/auth.service";
import { notifyUser } from "@/services/notification.service";
import { sendDocumentStatusEmail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { DOC_KIND_LABELS } from "@/lib/application-types";

const schema = z.object({
  id: z.string().min(1),
  status: z.enum(["IN_REVIEW", "VERIFIED", "NOT_VERIFIED"]).optional(),
  locked: z.boolean().optional(),
}).refine((v) => v.status !== undefined || v.locked !== undefined, {
  message: "Nothing to update",
});

const TITLES: Record<string, string> = {
  IN_REVIEW: "Document under review",
  VERIFIED: "Document verified",
  NOT_VERIFIED: "Document rejected",
};

// POST /api/v1/admin/documents — staff verifies or rejects any uploaded document.
export async function POST(request: Request) {
  await connection();
  try {
    await requireStaff();
    const { id, status, locked } = schema.parse(await request.json());

    const doc = await prisma.document.findUnique({
      where: { id },
      include: { user: { select: { email: true, firstName: true } } },
    });
    if (!doc) throw new ApiError(404, "NOT_FOUND", "Document not found");

    const updated = await prisma.document.update({
      where: { id },
      data: {
        ...(status !== undefined ? { status } : {}),
        ...(locked !== undefined ? { locked } : {}),
      },
    });

    if (status !== undefined && doc.status !== status && doc.userId) {
      const label = status.replaceAll("_", " ").toLowerCase();
      await notifyUser(
        doc.userId, "APPLICATION", TITLES[status],
        `${DOC_KIND_LABELS[doc.kind ?? ""] ?? doc.fileName} is now ${label}.`,
        "/dashboard/documents"
      );
      if (doc.user) {
        await sendDocumentStatusEmail(
          doc.user.email, doc.user.firstName,
          DOC_KIND_LABELS[doc.kind ?? ""] ?? doc.fileName,
          status
        );
      }
    }
    return ok({ id: updated.id, status: updated.status, locked: updated.locked }, "Document updated");
  } catch (error) {
    return fail(error);
  }
}
