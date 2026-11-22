"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardCheck, FileCheck2, LayoutDashboard, MessageSquare, Users,
} from "lucide-react";
import { cn } from "@/lib/utils";

const TABS = [
  { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/admin/applications", label: "Applications", icon: ClipboardCheck },
  { href: "/dashboard/admin/documents", label: "Document review", icon: FileCheck2 },
  { href: "/dashboard/admin/messages", label: "Messages", icon: MessageSquare },
];

export function AdminNav({ showUsers }: { showUsers: boolean }) {
  const pathname = usePathname();
  const tabs = showUsers ? [...TABS, { href: "/dashboard/admin/users", label: "Users", icon: Users }] : TABS;
  return (
    <div className="flex gap-1.5 overflow-x-auto rounded-2xl border border-neutral-100 bg-white p-1.5 shadow-sm">
      {tabs.map((t) => {
        const active = t.href === "/dashboard/admin" ? pathname === t.href : pathname.startsWith(t.href);
        return (
          <Link
            key={t.href}
            href={t.href}
            className={cn(
              "flex items-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2 text-sm font-semibold transition-colors",
              active ? "bg-[#c01420] text-white shadow" : "text-neutral-600 hover:bg-neutral-100"
            )}
          >
            <t.icon className="h-4 w-4" /> {t.label}
          </Link>
        );
      })}
    </div>
  );
}
