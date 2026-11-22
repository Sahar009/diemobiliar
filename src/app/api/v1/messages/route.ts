import { z } from "zod";
import { connection } from "next/server";
import { ok, fail, ApiError } from "@/lib/api";
import { getCurrentUser, isStaff } from "@/services/auth.service";
import { notifyUser } from "@/services/notification.service";
import { uploadToCloudinary } from "@/lib/cloudinary";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  conversationId: z.string().min(1).optional(),
  subject: z.string().max(120).optional(),
  body: z.string().min(1, "Message cannot be empty").max(4000),
});

const MAX_SIZE = 10 * 1024 * 1024; // 10 MB per file
const MAX_FILES = 5;
const ALLOWED_MIME = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/heic",
]);

type ParsedInput = z.infer<typeof schema> & { files: File[] };

async function parseInput(request: Request): Promise<ParsedInput> {
  if (request.headers.get("content-type")?.includes("multipart/form-data")) {
    const form = await request.formData();
    const files = form.getAll("files").filter((f): f is File => f instanceof File);
    if (files.length > MAX_FILES) throw new ApiError(400, "VALIDATION_ERROR", `At most ${MAX_FILES} files per message`);
    for (const f of files) {
      if (!ALLOWED_MIME.has(f.type)) {
        throw new ApiError(400, "VALIDATION_ERROR", `Only PDF and image files are accepted (${f.name})`);
      }
      if (f.size > MAX_SIZE) throw new ApiError(400, "VALIDATION_ERROR", `${f.name} exceeds the 10 MB limit`);
    }
    const raw = schema.safeParse({
      conversationId: String(form.get("conversationId") ?? "") || undefined,
      subject: String(form.get("subject") ?? "") || undefined,
      body: String(form.get("body") ?? "") || (files.length ? " " : ""),
    });
    if (!raw.success) throw new ApiError(400, "VALIDATION_ERROR", "Invalid message", raw.error.issues);
    return { ...raw.data, files };
  }
  const input = schema.parse(await request.json());
  return { ...input, files: [] };
}

// POST /api/v1/messages — send a message. Omit conversationId to start a new thread.
export async function POST(request: Request) {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Authentication required");
    const input = await parseInput(request);

    let participantIds: string[];
    let conversationId: string;

    if (input.conversationId) {
      const conv = await prisma.conversation.findUnique({
        where: { id: input.conversationId },
        include: { participants: true },
      });
      if (!conv) throw new ApiError(404, "NOT_FOUND", "Conversation not found");

      const me = conv.participants.find((p) => p.userId === user.id);
      if (!me) {
        // Staff may join any thread; customers only their own.
        if (!isStaff(user)) throw new ApiError(404, "NOT_FOUND", "Conversation not found");
        await prisma.conversationParticipant.create({
          data: { conversationId: conv.id, userId: user.id, type: "STAFF" },
        });
      }
      conversationId = conv.id;
      participantIds = conv.participants.map((p) => p.userId);
    } else {
      const conv = await prisma.conversation.create({
        data: {
          subject: input.subject?.trim() || "Support request",
          participants: {
            create: { userId: user.id, type: isStaff(user) ? "STAFF" : "CUSTOMER" },
          },
        },
        include: { participants: true },
      });
      conversationId = conv.id;
      participantIds = conv.participants.map((p) => p.userId);
    }

    const message = await prisma.message.create({
      data: { conversationId, senderId: user.id, body: input.body.trim() },
    });

    // Persist each attachment as a Document row linked to this message.
    for (const f of input.files) {
      const buffer = Buffer.from(await f.arrayBuffer());
      const uploaded = await uploadToCloudinary(buffer, f.name, "mobiliar/messages");
      await prisma.document.create({
        data: {
          entityType: "MESSAGE",
          entityId: message.id,
          userId: user.id,
          uploadedById: user.id,
          fileName: f.name,
          originalName: f.name,
          mimeType: f.type,
          sizeBytes: uploaded.bytes,
          storagePath: uploaded.secureUrl,
          kind: "attachment",
          status: "VERIFIED",
        },
      });
    }
    // Reopen the thread and bump recency.
    await prisma.conversation.update({
      where: { id: conversationId },
      data: { status: "OPEN", updatedAt: new Date() },
    });

    const preview = input.body.length > 90 ? `${input.body.slice(0, 90)}…` : input.body;
    await Promise.all(
      participantIds
        .filter((id) => id !== user.id)
        .map((id) =>
          notifyUser(id, "MESSAGE", `New message from ${user.firstName} ${user.lastName}`, preview, "/dashboard/messages")
        )
    );

    return ok({ id: message.id, conversationId }, "Message sent", 201);
  } catch (error) {
    return fail(error);
  }
}
