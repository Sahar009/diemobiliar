import { connection } from "next/server";
import { ok, fail, ApiError } from "@/lib/api";
import { getCurrentUser } from "@/services/auth.service";
import { notifyUser } from "@/services/notification.service";
import { sendDocumentReceivedEmail, sendDocumentStatusEmail } from "@/lib/mail";
import { DOC_KIND_LABELS, DOC_STATUS_META } from "@/lib/application-types";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";
import type { DocumentEntityType } from "@prisma/client";

const ALLOWED_TYPES = new Set<DocumentEntityType>(["APPLICATION", "USER", "GENERAL"]);
const MAX_SIZE = 10 * 1024 * 1024; // 10 MB
const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
]);

// POST /api/v1/uploads — multipart file upload to Cloudinary, persisted as a Document row.
// Fields: file (required), entityType, entityId, kind (e.g. "identity", "licence", "other").
export async function POST(request: Request) {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Sign in to upload documents");

    const form = await request.formData();
    const file = form.get("file");
    const entityType = String(form.get("entityType") ?? "GENERAL") as DocumentEntityType;
    const entityId = String(form.get("entityId") ?? "");
    const kind = String(form.get("kind") ?? "other");

    if (!(file instanceof File)) throw new ApiError(400, "VALIDATION_ERROR", "file is required");
    if (!entityId) throw new ApiError(400, "VALIDATION_ERROR", "entityId is required");
    if (!ALLOWED_TYPES.has(entityType)) throw new ApiError(400, "VALIDATION_ERROR", "Invalid entityType");
    if (!ALLOWED_MIME.has(file.type)) {
      throw new ApiError(400, "VALIDATION_ERROR", "Only PDF and image files are accepted");
    }
    if (file.size > MAX_SIZE) throw new ApiError(400, "VALIDATION_ERROR", "File exceeds the 10 MB limit");

    // Ownership check: applicants may only attach docs to their own draft application.
    if (entityType === "APPLICATION") {
      const app = await prisma.application.findFirst({ where: { id: entityId, userId: user.id } });
      if (!app) throw new ApiError(404, "NOT_FOUND", "Application not found");
      if (app.status !== "DRAFT") {
        throw new ApiError(409, "INVALID_STATUS", "Documents can only be added to draft applications");
      }
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const uploaded = await uploadToCloudinary(buffer, file.name, `mobiliar/${entityType.toLowerCase()}`);

    const document = await prisma.document.create({
      data: {
        entityType,
        entityId,
        userId: user.id,
        uploadedById: user.id,
        fileName: file.name,
        originalName: file.name,
        mimeType: file.type,
        sizeBytes: uploaded.bytes,
        storagePath: uploaded.secureUrl,
        kind,
      },
    });

    if (kind !== "avatar") {
      await notifyUser(
        user.id, "APPLICATION", "Document uploaded",
        `${DOC_KIND_LABELS[kind] ?? "A document"} (${file.name}) was uploaded and is awaiting review.`,
        "/dashboard/documents"
      );
      await sendDocumentReceivedEmail(
        user.email, user.firstName,
        DOC_KIND_LABELS[kind] ?? "A document", file.name
      );
    }

    return ok(
      { id: document.id, fileName: document.fileName, url: uploaded.secureUrl, kind, status: document.status, sizeBytes: document.sizeBytes },
      "File uploaded",
      201
    );
  } catch (error) {
    return fail(error);
  }
}

// DELETE /api/v1/uploads?id=<documentId> — remove a document the user uploaded
// (only while the owning application is still a draft).
export async function DELETE(request: Request) {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Sign in to manage documents");

    const id = new URL(request.url).searchParams.get("id");
    if (!id) throw new ApiError(400, "VALIDATION_ERROR", "Document id is required");

    const doc = await prisma.document.findFirst({ where: { id, userId: user.id } });
    if (!doc) throw new ApiError(404, "NOT_FOUND", "Document not found");

    if (doc.entityType === "APPLICATION") {
      const app = await prisma.application.findUnique({ where: { id: doc.entityId } });
      if (!app || app.userId !== user.id) throw new ApiError(404, "NOT_FOUND", "Document not found");
      if (app.status !== "DRAFT") {
        throw new ApiError(409, "INVALID_STATUS", "Documents can only be removed from draft applications");
      }
    }

    await prisma.document.delete({ where: { id: doc.id } });
    if (doc.kind !== "avatar") {
      await notifyUser(
        user.id, "APPLICATION", "Document removed",
        `${doc.fileName} was removed from your documents.`,
        "/dashboard/documents"
      );
    }
    return ok({ id: doc.id }, "Document removed");
  } catch (error) {
    return fail(error);
  }
}

const DOC_STATUSES = new Set(["IN_REVIEW", "VERIFIED", "NOT_VERIFIED"]);

// PATCH /api/v1/uploads — update a document's review status.
// Body: { id: string, status: "IN_REVIEW" | "VERIFIED" | "NOT_VERIFIED" }
export async function PATCH(request: Request) {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Sign in to manage documents");

    const body = (await request.json()) as { id?: string; status?: string };
    if (!body.id || !body.status || !DOC_STATUSES.has(body.status)) {
      throw new ApiError(400, "VALIDATION_ERROR", "id and a valid status are required");
    }

    const doc = await prisma.document.findFirst({ where: { id: body.id, userId: user.id } });
    if (!doc) throw new ApiError(404, "NOT_FOUND", "Document not found");

    if (doc.entityType === "APPLICATION") {
      const app = await prisma.application.findUnique({ where: { id: doc.entityId } });
      if (!app || app.userId !== user.id) throw new ApiError(404, "NOT_FOUND", "Document not found");
      if (app.status !== "DRAFT") {
        throw new ApiError(409, "INVALID_STATUS", "Document status can only change while the application is a draft");
      }
    }

    const updated = await prisma.document.update({
      where: { id: doc.id },
      data: { status: body.status },
    });
    if (doc.status !== body.status) {
      const label = DOC_STATUS_META[body.status as keyof typeof DOC_STATUS_META]?.label ?? body.status;
      await notifyUser(
        user.id, "APPLICATION",
        body.status === "VERIFIED" ? "Document verified" : body.status === "NOT_VERIFIED" ? "Document rejected" : "Document under review",
        `${DOC_KIND_LABELS[doc.kind ?? ""] ?? doc.fileName} is now ${label.toLowerCase()}.`,
        "/dashboard/documents"
      );
      await sendDocumentStatusEmail(
        user.email, user.firstName,
        DOC_KIND_LABELS[doc.kind ?? ""] ?? doc.fileName,
        body.status as "IN_REVIEW" | "VERIFIED" | "NOT_VERIFIED"
      );
    }
    return ok({ id: updated.id, status: updated.status }, "Document status updated");
  } catch (error) {
    return fail(error);
  }
}
