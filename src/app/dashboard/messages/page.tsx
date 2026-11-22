import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { MessageSquare } from "lucide-react";
import { getCurrentUser } from "@/services/auth.service";
import { prisma } from "@/lib/prisma";
import { ConversationList } from "@/components/dashboard/conversation-list";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Messages" };
export const instant = false;

export default async function MessagesPage() {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const conversations = await prisma.conversation.findMany({
    where: { participants: { some: { userId: user.id } } },
    orderBy: { updatedAt: "desc" },
    take: 20,
    include: {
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
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
            <MessageSquare className="h-6 w-6 text-[#c01420]" /> Messages
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Conversations with our advisors and claims team.
          </p>
        </div>
        <Link href="/contact" className={cn(buttonVariants({ variant: "outline", size: "sm" }))}>
          Contact support
        </Link>
      </div>

      <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
        <ConversationList
          canCompose
          canStart
          items={conversations.map((c) => ({
            id: c.id,
            subject: c.subject ?? `Conversation ${c.id.slice(-4)}`,
            status: c.status,
            updatedAt: c.updatedAt.toISOString(),
            messages: c.messages.map((m) => ({
              id: m.id,
              body: m.body,
              mine: m.senderId === user.id,
              sender: `${m.sender.firstName} ${m.sender.lastName}`.trim() || "Advisor",
              createdAt: m.createdAt.toISOString(),
              attachments: (attachMap.get(m.id) ?? []).map((a) => ({
                id: a.id, fileName: a.fileName, url: a.storagePath, mimeType: a.mimeType,
              })),
            })),
          }))}
        />
      </section>
    </div>
  );
}
