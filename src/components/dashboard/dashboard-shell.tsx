"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  LayoutDashboard, FileText, ClipboardList, FolderOpen, Bell, MessageSquare,
  User, Settings, LifeBuoy, Search, LogOut, ChevronDown, ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { NotificationBell } from "@/components/dashboard/notification-bell";

type NavItem = { href: string; label: string; icon: React.ElementType; badge?: number; soon?: boolean };

export function DashboardShell({
  children,
  userName,
  userEmail,
  userAvatar,
  unreadNotifications,
  userIsStaff,
}: {
  children: React.ReactNode;
  userName: string;
  userEmail: string;
  userAvatar?: string | null;
  unreadNotifications: number;
  userIsStaff?: boolean;
}) {
  const pathname = usePathname();
  const router = useRouter();

  async function logout() {
    await fetch("/api/v1/auth/logout", { method: "POST" });
    toast.success("Logged out");
    router.push("/login");
    router.refresh();
  }

  const nav: NavItem[] = [
    { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/dashboard/applications", label: "My Applications", icon: FileText },
    { href: "/dashboard/quotes", label: "My Quotes", icon: ClipboardList },
    { href: "/dashboard/documents", label: "Documents", icon: FolderOpen },
    { href: "/dashboard/messages", label: "Messages", icon: MessageSquare },
    { href: "/dashboard/notifications", label: "Notifications", icon: Bell, badge: unreadNotifications || undefined },
    { href: "/dashboard/profile", label: "Profile", icon: User },
    { href: "/dashboard/settings", label: "Settings", icon: Settings },
    { href: "/contact", label: "Help & Support", icon: LifeBuoy },
    ...(userIsStaff ? [{ href: "/dashboard/admin", label: "Admin", icon: ShieldCheck }] : []),
  ];

  const initials = userName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="flex min-h-screen flex-1 bg-[#f5f5f7]">
      {/* Sidebar */}
      <aside className="relative hidden w-60 shrink-0 flex-col overflow-hidden border-r border-neutral-100 bg-white lg:flex">
        <Link href="/" className="flex items-center gap-2.5 px-5 py-6">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#d92331] to-[#8f0d15] text-white shadow">
            <ShieldCheck className="h-5 w-5" />
          </span>
          <span className="leading-tight">
            <span className="block text-lg font-bold text-[#c01420]">Mobiliar</span>
            <span className="block text-[10px] font-medium text-muted-foreground">Claim. Protect. Insure.</span>
          </span>
        </Link>

        <nav className="mt-4 flex-1 space-y-1 px-4">
          {nav.map((item) => {
            const active = pathname === item.href;
            const Icon = item.icon;
            if (item.soon) {
              return (
                <span
                  key={item.href}
                  className="flex cursor-default items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-neutral-400"
                >
                  <Icon className="h-[18px] w-[18px]" />
                  <span className="flex-1">{item.label}</span>
                  {item.badge ? (
                    <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-[#c01420] px-1.5 text-[10px] font-bold text-white">
                      {item.badge}
                    </span>
                  ) : (
                    <span className="text-[10px] font-medium uppercase tracking-wide text-neutral-300">soon</span>
                  )}
                </span>
              );
            }
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors",
                  active ? "bg-[#c01420] text-white shadow" : "text-neutral-700 hover:bg-neutral-100"
                )}
              >
                <Icon className="h-[18px] w-[18px]" />
                <span className="flex-1">{item.label}</span>
                {item.badge ? (
                  <span className={cn("flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold", active ? "bg-white/25 text-white" : "bg-[#c01420] text-white")}>
                    {item.badge}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        {/* Log out + decorative red wave */}
        <div className="relative z-10 px-4 pb-5">
          <button
            type="button"
            onClick={logout}
            className="flex w-full items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-[18px] w-[18px]" /> Log Out
          </button>
        </div>
        <div className="pointer-events-none absolute bottom-0 left-0 right-0 -z-0 h-36">
          <svg viewBox="0 0 240 140" preserveAspectRatio="none" className="absolute inset-0 h-full w-full">
            <path d="M0,60 C60,20 180,110 240,50 L240,140 L0,140 Z" fill="#d92331" />
            <path d="M0,90 C70,50 170,140 240,80 L240,140 L0,140 Z" fill="#a50f1a" />
            <path d="M0,115 C80,80 160,150 240,110 L240,140 L0,140 Z" fill="#7d0a11" />
          </svg>
        </div>
      </aside>

      {/* Main column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Topbar */}
        <header className="sticky top-0 z-20 flex items-center gap-4 border-b border-neutral-100 bg-white px-5 py-3 sm:px-8">
          <Link href="/" className="flex items-center gap-2 font-bold text-[#c01420] lg:hidden">Mobiliar</Link>
          <div className="relative mx-auto w-full max-w-md">
            <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input
              type="search"
              placeholder="Search your quotes, documents…"
              className="w-full rounded-full border-none bg-[#f1f1f4] py-2.5 pl-11 pr-4 text-sm outline-none transition-shadow focus:ring-2 focus:ring-[#c01420]/30"
            />
          </div>
          <NotificationBell initialUnread={unreadNotifications} />
          <Link
            href="/dashboard/profile"
            className="group flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition-colors hover:bg-neutral-100"
            title="Open your profile"
          >
            <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#d92331] to-[#8f0d15] text-xs font-bold text-white transition-transform group-hover:scale-105">
              {userAvatar ? <img src={userAvatar} alt="" className="h-full w-full object-cover" /> : initials}
            </span>
            <span className="hidden max-w-[150px] truncate text-sm font-semibold sm:block">
              {userName}
            </span>
            <ChevronDown className="hidden h-4 w-4 text-neutral-400 transition-transform group-hover:translate-y-0.5 sm:block" />
          </Link>
        </header>

        <main className="flex-1 px-5 py-6 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
