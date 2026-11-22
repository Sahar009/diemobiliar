"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, FileText, Loader2, MessageSquare, Paperclip, PenLine, Send, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export type ConversationItem = {
  id: string;
  subject: string;
  status: string;
  updatedAt: string;
  messages: {
    id: string; body: string; mine: boolean; sender: string; createdAt: string;
    attachments: { id: string; fileName: string; url: string; mimeType: string }[];
  }[];
};

export function ConversationList({
  items,
  canCompose = false,
  canStart = false,
}: {
  items: ConversationItem[];
  canCompose?: boolean;
  canStart?: boolean;
}) {
  const router = useRouter();
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [fileMap, setFileMap] = useState<Record<string, File[]>>({});
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [sending, setSending] = useState<string | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [newForm, setNewForm] = useState({ subject: "", body: "" });
  const [newBusy, setNewBusy] = useState(false);

  async function send(conversationId: string) {
    const body = (drafts[conversationId] ?? "").trim();
    const files = fileMap[conversationId] ?? [];
    if (!body && files.length === 0) return;
    setSending(conversationId);
    const res = files.length
      ? await fetch("/api/v1/messages", {
          method: "POST",
          body: (() => {
            const fd = new FormData();
            fd.append("conversationId", conversationId);
            if (body) fd.append("body", body);
            files.forEach((f) => fd.append("files", f));
            return fd;
          })(),
        })
      : await fetch("/api/v1/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ conversationId, body }),
        });
    const json = await res.json().catch(() => null);
    if (res.ok) {
      setDrafts((d) => ({ ...d, [conversationId]: "" }));
      setFileMap((m) => ({ ...m, [conversationId]: [] }));
      router.refresh();
    } else {
      toast.error(json?.message ?? "Could not send message");
    }
    setSending(null);
  }

  async function startConversation() {
    if (!newForm.body.trim() && newFiles.length === 0) return;
    setNewBusy(true);
    const res = newFiles.length
      ? await fetch("/api/v1/messages", {
          method: "POST",
          body: (() => {
            const fd = new FormData();
            if (newForm.subject.trim()) fd.append("subject", newForm.subject.trim());
            if (newForm.body.trim()) fd.append("body", newForm.body);
            newFiles.forEach((f) => fd.append("files", f));
            return fd;
          })(),
        })
      : await fetch("/api/v1/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subject: newForm.subject.trim() || undefined, body: newForm.body }),
        });
    const json = await res.json().catch(() => null);
    if (res.ok) {
      setNewForm({ subject: "", body: "" });
      setNewFiles([]);
      setNewOpen(false);
      router.refresh();
    } else {
      toast.error(json?.message ?? "Could not start conversation");
    }
    setNewBusy(false);
  }

  if (items.length === 0 && !canStart) {
    return (
      <div className="py-12 text-center">
        <MessageSquare className="mx-auto h-8 w-8 text-neutral-300" />
        <p className="mt-3 text-sm text-muted-foreground">
          No conversations yet. Our team will reach out here if we need anything from you.
        </p>
      </div>
    );
  }

  return (
    <div>
      {canStart && (
        <div className="mb-3">
          {newOpen ? (
            <div className="space-y-2.5 rounded-xl border border-neutral-200 bg-neutral-50/60 p-4">
              <input
                value={newForm.subject}
                onChange={(e) => setNewForm((f) => ({ ...f, subject: e.target.value }))}
                placeholder="Subject (e.g. Question about my application)"
                className="w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-[#c01420]/30"
              />
              <textarea
                value={newForm.body}
                onChange={(e) => setNewForm((f) => ({ ...f, body: e.target.value }))}
                placeholder="Write your message to the support team…"
                rows={3}
                className="w-full resize-none rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-[#c01420]/30"
              />
              <input
                id="new-msg-files"
                type="file"
                multiple
                accept="image/*,.pdf"
                className="hidden"
                onChange={(e) => setNewFiles((f) => [...f, ...Array.from(e.target.files ?? [])].slice(0, 5))}
              />
              <label
                htmlFor="new-msg-files"
                className="inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-xl border border-neutral-200 bg-white px-3 py-2 text-xs font-semibold text-neutral-600 transition-colors hover:bg-neutral-100"
              >
                <Paperclip className="h-3.5 w-3.5" /> Attach files
              </label>
              {newFiles.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {newFiles.map((f, i) => (
                    <span key={i} className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-medium text-neutral-600 ring-1 ring-neutral-200">
                      {f.name}
                      <button type="button" onClick={() => setNewFiles((fs) => fs.filter((_, j) => j !== i))} aria-label="Remove file">
                        <X className="h-3 w-3 text-neutral-400 hover:text-red-500" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="flex justify-end gap-2">
                <button type="button" onClick={() => setNewOpen(false)} className="rounded-xl px-3 py-2 text-sm font-semibold text-neutral-500 hover:bg-neutral-100">
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={startConversation}
                  disabled={newBusy || (!newForm.body.trim() && newFiles.length === 0)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#c01420] px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                >
                  {newBusy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send
                </button>
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setNewOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-[#c01420]/40 bg-[#c01420]/5 px-4 py-2.5 text-sm font-semibold text-[#c01420] transition-colors hover:bg-[#c01420]/10"
            >
              <PenLine className="h-4 w-4" /> New message to support
            </button>
          )}
        </div>
      )}

      {items.length === 0 ? (
        <div className="py-8 text-center text-sm text-muted-foreground">No conversations yet — start one above.</div>
      ) : (
    <ul className="divide-y divide-neutral-100">
      {items.map((c, i) => {
        const open = openId === c.id;
        const last = c.messages[c.messages.length - 1];
        return (
          <li key={c.id} className="doc-item" style={{ animationDelay: `${i * 40}ms` }}>
            <button
              type="button"
              onClick={() => setOpenId(open ? null : c.id)}
              className="flex w-full items-center gap-3.5 py-3.5 text-left"
            >
              <span className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl",
                open ? "bg-[#c01420]/10 text-[#c01420]" : "bg-neutral-100 text-neutral-500"
              )}>
                <MessageSquare className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{c.subject}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {last ? last.body : "No messages"} · {new Date(c.updatedAt).toLocaleDateString("en-CH")}
                </p>
              </div>
              <span className={cn(
                "shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                c.status === "OPEN" ? "bg-green-50 text-green-700" : "bg-neutral-100 text-neutral-500"
              )}>
                {c.status.toLowerCase()}
              </span>
              <ChevronDown className={cn("h-4 w-4 shrink-0 text-neutral-400 transition-transform", open && "rotate-180")} />
            </button>

            {open && (
              <div className="space-y-2.5 border-t border-neutral-100 bg-neutral-50/60 px-3 py-4">
                {c.messages.length === 0 ? (
                  <p className="py-2 text-center text-xs text-muted-foreground">No messages in this thread yet.</p>
                ) : (
                  c.messages.map((m) => (
                    <div key={m.id} className={cn("flex", m.mine ? "justify-end" : "justify-start")}>
                      <div className={cn(
                        "max-w-[80%] rounded-2xl px-3.5 py-2 text-sm shadow-sm",
                        m.mine ? "rounded-br-sm bg-[#c01420] text-white" : "rounded-bl-sm bg-white"
                      )}>
                        {!m.mine && <p className="mb-0.5 text-[10px] font-bold text-[#c01420]">{m.sender}</p>}
                        {m.body.trim() && <p className="whitespace-pre-wrap">{m.body}</p>}
                        {m.attachments.length > 0 && (
                          <div className="mt-1.5 space-y-1.5">
                            {m.attachments.map((a) =>
                              a.mimeType.startsWith("image/") ? (
                                <a key={a.id} href={a.url} target="_blank" rel="noopener noreferrer">
                                  <img
                                    src={a.url}
                                    alt={a.fileName}
                                    className="max-h-40 rounded-lg border border-white/20 object-cover"
                                  />
                                </a>
                              ) : (
                                <a
                                  key={a.id}
                                  href={a.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className={cn(
                                    "flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-medium underline",
                                    m.mine ? "bg-white/10 text-white" : "bg-neutral-50 text-[#c01420]"
                                  )}
                                >
                                  <FileText className="h-3.5 w-3.5 shrink-0" />
                                  <span className="truncate">{a.fileName}</span>
                                </a>
                              )
                            )}
                          </div>
                        )}
                        <p className={cn("mt-1 text-[10px]", m.mine ? "text-white/70" : "text-neutral-400")}>
                          {new Date(m.createdAt).toLocaleString("en-CH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                        </p>
                      </div>
                    </div>
                  ))
                )}

                {canCompose && (
                  <div className="space-y-1.5 pt-2">
                    {(fileMap[c.id]?.length ?? 0) > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {fileMap[c.id].map((f, i) => (
                          <span key={i} className="inline-flex items-center gap-1 rounded-lg bg-white px-2 py-1 text-[11px] font-medium text-neutral-600 ring-1 ring-neutral-200">
                            {f.name}
                            <button type="button" onClick={() => setFileMap((m) => ({ ...m, [c.id]: m[c.id].filter((_, j) => j !== i) }))} aria-label="Remove file">
                              <X className="h-3 w-3 text-neutral-400 hover:text-red-500" />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  <div className="flex items-end gap-2">
                    <input
                      id={`files-${c.id}`}
                      type="file"
                      multiple
                      accept="image/*,.pdf"
                      className="hidden"
                      onChange={(e) => setFileMap((m) => ({ ...m, [c.id]: [...(m[c.id] ?? []), ...Array.from(e.target.files ?? [])].slice(0, 5) }))}
                    />
                    <label
                      htmlFor={`files-${c.id}`}
                      title="Attach files"
                      className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-500 transition-colors hover:bg-neutral-100"
                    >
                      <Paperclip className="h-4 w-4" />
                    </label>
                    <textarea
                      value={drafts[c.id] ?? ""}
                      onChange={(e) => setDrafts((d) => ({ ...d, [c.id]: e.target.value }))}
                      onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(c.id); } }}
                      placeholder="Write a reply…"
                      rows={2}
                      className="flex-1 resize-none rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-[#c01420]/30"
                    />
                    <button
                      type="button"
                      onClick={() => send(c.id)}
                      disabled={sending === c.id || (!(drafts[c.id] ?? "").trim() && (fileMap[c.id]?.length ?? 0) === 0)}
                      title="Send"
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#c01420] text-white transition-opacity hover:opacity-90 disabled:opacity-40"
                    >
                      {sending === c.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    </button>
                  </div>
                  </div>
                )}
              </div>
            )}
          </li>
        );
      })}
    </ul>
      )}
    </div>
  );
}
