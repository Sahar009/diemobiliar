"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export type AdminUserRow = {
  id: string;
  name: string;
  email: string;
  avatarUrl: string | null;
  initials: string;
  roles: string[];
  applications: number;
  joinedAt: string;
  status: string;
};

const ALL_ROLES = ["CUSTOMER", "AGENT", "SUPPORT_OFFICER", "CLAIMS_OFFICER", "ADMIN", "SUPER_ADMIN"] as const;

const STATUS_STYLE: Record<string, string> = {
  ACTIVE: "bg-green-50 text-green-700",
  PENDING_VERIFICATION: "bg-amber-50 text-amber-700",
  SUSPENDED: "bg-orange-50 text-orange-700",
  DISABLED: "bg-red-50 text-red-700",
};

export function AdminUsersTable({
  rows,
  canEditRoles,
  currentUserId,
}: {
  rows: AdminUserRow[];
  canEditRoles: boolean;
  currentUserId: string;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<string | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);

  function openEditor(u: AdminUserRow) {
    setPicked(new Set(u.roles));
    setEditing(editing === u.id ? null : u.id);
  }

  function toggle(role: string) {
    setPicked((p) => {
      const next = new Set(p);
      if (next.has(role)) next.delete(role);
      else next.add(role);
      return next;
    });
  }

  async function save(u: AdminUserRow) {
    if (picked.size === 0) { toast.error("Select at least one role"); return; }
    setBusy(true);
    const res = await fetch("/api/v1/admin/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: u.id, roles: [...picked] }),
    });
    const json = await res.json().catch(() => null);
    if (res.ok) {
      toast.success(`Roles updated for ${u.name}`);
      setEditing(null);
      router.refresh();
    } else {
      toast.error(json?.message ?? "Could not update roles");
    }
    setBusy(false);
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-100 text-xs uppercase tracking-wide text-neutral-400">
            <th className="pb-2 pr-4 font-semibold">Name</th>
            <th className="pb-2 pr-4 font-semibold">Email</th>
            <th className="pb-2 pr-4 font-semibold">Roles</th>
            <th className="pb-2 pr-4 font-semibold">Applications</th>
            <th className="pb-2 pr-4 font-semibold">Joined</th>
            <th className="pb-2 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-50">
          {rows.map((u, i) => (
            <Fragment key={u.id}>
              <tr className="doc-item" style={{ animationDelay: `${i * 25}ms` }}>
                <td className="py-3 pr-4">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-[#d92331] to-[#8f0d15] text-[10px] font-bold text-white">
                      {u.avatarUrl ? (
                        <img src={u.avatarUrl} alt="" className="h-full w-full object-cover" />
                      ) : (
                        u.initials
                      )}
                    </span>
                    <div>
                      <Link href={`/dashboard/admin/users/${u.id}`} className="font-semibold hover:text-[#c01420] hover:underline">
                        {u.name}
                      </Link>
                      {u.id === currentUserId && <p className="text-[10px] font-bold uppercase text-[#c01420]">You</p>}
                    </div>
                  </div>
                </td>
                <td className="py-3 pr-4 text-xs text-muted-foreground">{u.email}</td>
                <td className="py-3 pr-4">
                  <div className="flex flex-wrap items-center gap-1">
                    {u.roles.map((r) => (
                      <span key={r} className="rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-bold">
                        {r.replaceAll("_", " ")}
                      </span>
                    ))}
                    {canEditRoles && u.id !== currentUserId && (
                      <button
                        type="button"
                        onClick={() => openEditor(u)}
                        title="Edit roles"
                        className="flex h-6 items-center gap-1 rounded-full border border-[#c01420]/30 px-2 text-[10px] font-bold text-[#c01420] transition-colors hover:bg-[#c01420]/10"
                      >
                        <ShieldCheck className="h-3 w-3" /> Edit
                      </button>
                    )}
                  </div>
                </td>
                <td className="py-3 pr-4 text-xs">{u.applications}</td>
                <td className="py-3 pr-4 text-xs text-muted-foreground">
                  {new Date(u.joinedAt).toLocaleDateString("en-CH")}
                </td>
                <td className="py-3">
                  <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase", STATUS_STYLE[u.status] ?? "bg-neutral-100")}>
                    {u.status.replaceAll("_", " ")}
                  </span>
                </td>
              </tr>
              {editing === u.id && (
                <tr className="bg-neutral-50/60">
                  <td colSpan={6} className="px-4 py-3.5">
                    <div className="flex flex-wrap items-center gap-4">
                      {ALL_ROLES.map((r) => (
                        <label key={r} className="flex cursor-pointer items-center gap-1.5 text-xs font-semibold text-neutral-600">
                          <input
                            type="checkbox"
                            checked={picked.has(r)}
                            onChange={() => toggle(r)}
                            className="h-4 w-4 rounded border-neutral-300 accent-[#c01420]"
                          />
                          {r.replaceAll("_", " ").toLowerCase()}
                        </label>
                      ))}
                      <div className="ml-auto flex gap-2">
                        <button
                          type="button"
                          onClick={() => setEditing(null)}
                          className="rounded-xl px-3 py-1.5 text-xs font-semibold text-neutral-500 hover:bg-neutral-100"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => save(u)}
                          disabled={busy}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#c01420] px-4 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
                        >
                          {busy && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save roles
                        </button>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
