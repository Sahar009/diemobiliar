"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell, Check, CheckCheck, ClipboardList, CreditCard, FileText,
  Landmark, LifeBuoy, MessageSquare, ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string;
  link: string | null;
  isRead: boolean;
  createdAt: string;
};

const TYPE_ICONS: Record<string, React.ElementType> = {
  QUOTE: ClipboardList,
  APPLICATION: FileText,
  POLICY: ShieldCheck,
  PAYMENT: CreditCard,
  CLAIM: Landmark,
  SUPPORT: LifeBuoy,
  MESSAGE: MessageSquare,
  SYSTEM: Bell,
};

export function NotificationList({ items }: { items: NotificationItem[] }) {
  const router = useRouter();
  const [unread, setUnread] = useState(() => new Set(items.filter((n) => !n.isRead).map((n) => n.id)));
  const [busy, setBusy] = useState<string | "all" | null>(null);

  async function mark(id?: string) {
    setBusy(id ?? "all");
    const res = await fetch("/api/v1/notifications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(id ? { id } : {}),
    });
    if (res.ok) {
      setUnread((s) => {
        const next = new Set(s);
        if (id) next.delete(id);
        else next.clear();
        return next;
      });
      router.refresh();
    } else {
      toast.error("Could not update notification");
    }
    setBusy(null);
  }

  if (items.length === 0) {
    return (
      <div className="py-12 text-center">
        <Bell className="mx-auto h-8 w-8 text-neutral-300" />
        <p className="mt-3 text-sm text-muted-foreground">You're all caught up - no notifications yet.</p>
      </div>
    );
  }

  return (
    <div>
      {unread.size > 0 && (
        <div className="flex justify-end pb-2">
          <button
            type="button"
            onClick={() => mark()}
            disabled={busy === "all"}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#c01420] hover:underline disabled:opacity-50"
          >
            <CheckCheck className="h-3.5 w-3.5" /> Mark all as read
          </button>
        </div>
      )}
      <ul className="divide-y divide-neutral-100">
        {items.map((n, i) => {
          const Icon = TYPE_ICONS[n.type] ?? Bell;
          const read = !unread.has(n.id);
          const row = (
            <>
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-colors",
                  read ? "bg-neutral-100 text-neutral-400" : "bg-[#c01420]/10 text-[#c01420]"
                )}
              >
                <Icon className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className={cn("truncate text-sm", read ? "font-medium text-neutral-600" : "font-bold")}>
                    {n.title}
                  </p>
                  {!read && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#c01420]" />}
                </div>
                <p className={cn("mt-0.5 line-clamp-2 text-xs", read ? "text-neutral-400" : "text-muted-foreground")}>
                  {n.body}
                </p>
                <p className="mt-1 text-[11px] text-neutral-400">
                  {new Date(n.createdAt).toLocaleString("en-CH", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
              {!read && (
                <button
                  type="button"
                  onClick={(e) => { e.preventDefault(); mark(n.id); }}
                  disabled={busy === n.id}
                  title="Mark as read"
                  className="shrink-0 rounded-lg p-2 text-neutral-300 transition-colors hover:bg-green-50 hover:text-green-600"
                >
                  <Check className="h-4 w-4" />
                </button>
              )}
            </>
          );
          return (
            <li key={n.id} className="doc-item" style={{ animationDelay: `${i * 40}ms` }}>
              {n.link ? (
                <Link href={n.link} className="flex items-start gap-3.5 py-3.5 transition-colors hover:bg-neutral-50/60">
                  {row}
                </Link>
              ) : (
                <div className="flex items-start gap-3.5 py-3.5">{row}</div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
