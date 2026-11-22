import { connection } from "next/server";
import { getCurrentUser } from "@/services/auth.service";
import { prisma } from "@/lib/prisma";
import { ConversationList } from "@/components/dashboard/conversation-list";

export const metadata = { title: "Admin · Messages" };
export const instant = false;

export default async function AdminMessagesPage() {
  await connection();
  const me = await getCurrentUser();

  const conversations = await prisma.conversation.findMany({
    orderBy: { updatedAt: "desc" },
    take: 50,
    include: {
      participants: { include: { user: { select: { firstName: true, lastName: true } } } },
      messages: {
        where: { isInternalNote: false },
        orderBy: { createdAt: "asc" },
        include: { sender: { select: { firstName: true, lastName: true } } },
      },
    },
  });

  const messageIds = conversations.flatMap((c) => c.messages.map((m) => m.id));
  const attachments = await prisma.document.findMany({
    where: { entityType: "MESSAGE", entityId: { in: messageIds } },
  });
  const attachMap = new Map<string, typeof attachments>();
  for (const a of attachments) {
    const list = attachMap.get(a.entityId) ?? [];
    list.push(a);
    attachMap.set(a.entityId, list);
  }

  return (
    <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
      <h2 className="border-l-4 border-[#c01420] pl-3 text-lg font-bold">Customer conversations</h2>
      <p className="mt-1 pl-3 text-xs text-muted-foreground">
        Expand a thread and reply — the customer is notified automatically.
      </p>
      <div className="mt-4">
        <ConversationList
          canCompose
          items={conversations.map((c) => ({
            id: c.id,
            subject:
              c.subject ??
              `Conversation with ${c.participants.map((p) => `${p.user.firstName} ${p.user.lastName}`.trim()).join(", ")}`,
            status: c.status,
            updatedAt: c.updatedAt.toISOString(),
            messages: c.messages.map((m) => ({
              id: m.id,
              body: m.body,
              mine: m.senderId === me?.id,
              sender: `${m.sender.firstName} ${m.sender.lastName}`.trim() || "Customer",
              createdAt: m.createdAt.toISOString(),
              attachments: (attachMap.get(m.id) ?? []).map((a) => ({
                id: a.id, fileName: a.fileName, url: a.storagePath, mimeType: a.mimeType,
              })),
            })),
          }))}
        />
      </div>
    </section>
  );
}
