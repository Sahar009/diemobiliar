"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export type AdminAppRow = {
  id: string;
  reference: string;
  type: string;
  status: string;
  product: string | null;
  customer: string;
  email: string;
  createdAt: string;
};

const STATUSES = [
  "SUBMITTED", "IN_REVIEW", "INFORMATION_REQUESTED", "APPROVED", "REJECTED", "ISSUED", "CANCELLED",
] as const;

const STATUS_STYLE: Record<string, string> = {
  DRAFT: "bg-neutral-100 text-neutral-500",
  SUBMITTED: "bg-blue-50 text-blue-700",
  IN_REVIEW: "bg-amber-50 text-amber-700",
  INFORMATION_REQUESTED: "bg-orange-50 text-orange-700",
  APPROVED: "bg-green-50 text-green-700",
  REJECTED: "bg-red-50 text-red-700",
  ISSUED: "bg-emerald-50 text-emerald-700",
  CANCELLED: "bg-neutral-100 text-neutral-500",
};

const selectCls =
  "rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs font-semibold outline-none transition-shadow focus:ring-2 focus:ring-[#c01420]/30";

export function AdminAppsTable({ rows }: { rows: AdminAppRow[] }) {
  const router = useRouter();
  const [busy, setBusy] = useState<string | null>(null);

  async function setStatus(id: string, status: string) {
    setBusy(id);
    const res = await fetch("/api/v1/admin/applications", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const json = await res.json().catch(() => null);
    if (res.ok) router.refresh();
    else toast.error(json?.message ?? "Could not update status");
    setBusy(null);
  }

  if (rows.length === 0) {
    return <p className="py-10 text-center text-sm text-muted-foreground">No applications yet.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-neutral-100 text-xs uppercase tracking-wide text-neutral-400">
            <th className="pb-2 pr-4 font-semibold">Reference</th>
            <th className="pb-2 pr-4 font-semibold">Customer</th>
            <th className="pb-2 pr-4 font-semibold">Type</th>
            <th className="pb-2 pr-4 font-semibold">Product</th>
            <th className="pb-2 pr-4 font-semibold">Created</th>
            <th className="pb-2 font-semibold">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-50">
          {rows.map((r, i) => (
            <tr key={r.id} className="doc-item" style={{ animationDelay: `${i * 30}ms` }}>
              <td className="py-3 pr-4 font-mono text-xs font-bold">{r.reference}</td>
              <td className="py-3 pr-4">
                <p className="font-semibold">{r.customer}</p>
                <p className="text-xs text-muted-foreground">{r.email}</p>
              </td>
              <td className="py-3 pr-4 text-xs">{r.type}</td>
              <td className="py-3 pr-4 text-xs">{r.product ?? "—"}</td>
              <td className="py-3 pr-4 text-xs text-muted-foreground">
                {new Date(r.createdAt).toLocaleDateString("en-CH")}
              </td>
              <td className="py-3">
                <div className="flex items-center gap-2">
                  <span className={cn("rounded-full px-2 py-0.5 text-[10px] font-bold uppercase", STATUS_STYLE[r.status] ?? "bg-neutral-100")}>
                    {r.status.replaceAll("_", " ")}
                  </span>
                  {busy === r.id ? (
                    <Loader2 className="h-4 w-4 animate-spin text-neutral-400" />
                  ) : (
                    <select
                      defaultValue=""
                      onChange={(e) => { if (e.target.value) setStatus(r.id, e.target.value); e.target.value = ""; }}
                      className={selectCls}
                      aria-label={`Change status of ${r.reference}`}
                    >
                      <option value="" disabled>Move to…</option>
                      {STATUSES.filter((s) => s !== r.status).map((s) => (
                        <option key={s} value={s}>{s.replaceAll("_", " ").toLowerCase()}</option>
                      ))}
                    </select>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
