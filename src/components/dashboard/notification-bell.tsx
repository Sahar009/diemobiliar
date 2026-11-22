"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { cn } from "@/lib/utils";

const POLL_MS = 30_000;

// Polls for the unread count so the badge reacts without a page reload.
export function NotificationBell({ initialUnread }: { initialUnread: number }) {
  const [unread, setUnread] = useState(initialUnread);
  const [pulse, setPulse] = useState(false);
  const prev = useRef(initialUnread);

  useEffect(() => {
    let alive = true;
    async function refresh() {
      try {
        const res = await fetch("/api/v1/notifications");
        if (!res.ok) return;
        const json = await res.json();
        if (!json.success || !alive) return;
        const next = json.data.unread as number;
        setUnread(next);
        if (next > prev.current) {
          setPulse(true);
          setTimeout(() => setPulse(false), 1200);
        }
        prev.current = next;
      } catch {
        /* offline — keep last count */
      }
    }
    const onVisible = () => { if (!document.hidden) refresh(); };
    const t = setInterval(refresh, POLL_MS);
    document.addEventListener("visibilitychange", onVisible);
    return () => { alive = false; clearInterval(t); document.removeEventListener("visibilitychange", onVisible); };
  }, []);

  return (
    <Link
      href="/dashboard/notifications"
      className={cn("relative rounded-full p-2 text-neutral-600 transition-colors hover:bg-neutral-100", pulse && "animate-bell-ring")}
      aria-label={`${unread} unread notifications`}
    >
      <Bell className={cn("h-5 w-5 transition-transform", pulse && "rotate-12")} />
      {unread > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#c01420] px-1 text-[9px] font-bold text-white transition-transform duration-200">
          {unread > 99 ? "99+" : unread}
        </span>
      )}
    </Link>
  );
}
