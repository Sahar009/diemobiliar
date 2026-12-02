"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, FileText, Loader2, Lock, LockOpen, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export type AdminDocRow = {
  id: string;
  fileName: string;
  kind: string;
  kindLabel: string;
  status: string;
  locked: boolean;
  mimeType: string | null;
  url: string;
  owner: string;
  email: string;
  createdAt: string;
};

const STATUS_STYLE: Record<string, string> = {
  IN_REVIEW: "bg-amber-50 text-amber-700",
  VERIFIED: "bg-green-50 text-green-700",
  NOT_VERIFIED: "bg-red-50 text-red-700",
};

type TabKey = "IN_REVIEW" | "VERIFIED" | "NOT_VERIFIED" | "ALL";
type DocStatus = Exclude<TabKey, "ALL">;

const TABS: { key: TabKey; label: string }[] = [
  { key: "IN_REVIEW", label: "In review" },
  { key: "VERIFIED", label: "Verified" },
  { key: "NOT_VERIFIED", label: "Rejected" },
  { key: "ALL", label: "All" },
];

const selectCls =
  "rounded-lg border border-neutral-200 bg-white px-2 py-1.5 text-xs font-semibold outline-none transition-shadow focus:ring-2 focus:ring-[#c01420]/30";

export function AdminDocsQueue({ rows }: { rows: AdminDocRow[] }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>("IN_REVIEW");
  const [busy, setBusy] = useState<string | null>(null);
  const [preview, setPreview] = useState<AdminDocRow | null>(null);

  const counts: Record<TabKey, number> = { IN_REVIEW: 0, VERIFIED: 0, NOT_VERIFIED: 0, ALL: rows.length };
  for (const r of rows) {
    if (r.status in counts) counts[r.status as TabKey]++;
  }
  const filtered = tab === "ALL" ? rows : rows.filter((r) => r.status === tab);

  async function decide(id: string, status: DocStatus) {
    setBusy(id);
    const res = await fetch("/api/v1/admin/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    const json = await res.json().catch(() => null);
    if (res.ok) router.refresh();
    else toast.error(json?.message ?? "Could not update document");
    setBusy(null);
  }

  async function toggleLock(d: AdminDocRow) {
    setBusy(`lock-${d.id}`);
    const res = await fetch("/api/v1/admin/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: d.id, locked: !d.locked }),
    });
    const json = await res.json().catch(() => null);
    if (res.ok) {
      toast.success(d.locked ? "Document unlocked" : "Document locked — hidden from the user");
      router.refresh();
    } else {
      toast.error(json?.message ?? "Could not update document");
    }
    setBusy(null);
  }

  if (rows.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        No documents uploaded yet.
      </p>
    );
  }

  return (
    <>
      <div className="mb-3 flex flex-wrap gap-1.5">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors",
              tab === t.key
                ? "bg-[#c01420] text-white"
                : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200"
            )}
          >
            {t.label} · {counts[t.key]}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">
          Nothing in this bucket right now.
        </p>
      ) : (
      <ul className="divide-y divide-neutral-100">
        {filtered.map((d, i) => {
          const isImage = (d.mimeType ?? "").startsWith("image/");
          return (
            <li key={d.id} className="doc-item flex items-center gap-4 py-3.5" style={{ animationDelay: `${i * 30}ms` }}>
              <button
                type="button"
                onClick={() => setPreview(d)}
                className="h-14 w-14 shrink-0 overflow-hidden rounded-xl border border-neutral-100 bg-neutral-50"
              >
                {isImage ? (
                  <img src={d.url} alt={d.fileName} className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full w-full items-center justify-center text-neutral-400">
                    <FileText className="h-6 w-6" />
                  </span>
                )}
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{d.kindLabel}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {d.fileName} · {d.owner} ({d.email}) · {new Date(d.createdAt).toLocaleDateString("en-CH")}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <span className={cn(
                  "rounded-full px-2 py-0.5 text-[10px] font-bold uppercase",
                  STATUS_STYLE[d.status] ?? "bg-neutral-100"
                )}>
                  {d.status.replaceAll("_", " ")}
                </span>
                {d.locked && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-neutral-800 px-2 py-0.5 text-[10px] font-bold uppercase text-white">
                    <Lock className="h-3 w-3" /> Locked
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => toggleLock(d)}
                  title={d.locked ? "Unlock — user can open the file again" : "Lock — user sees it but can't open the file"}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-xl transition-colors",
                    d.locked
                      ? "bg-neutral-800 text-white hover:bg-neutral-700"
                      : "bg-neutral-100 text-neutral-400 hover:bg-neutral-200 hover:text-neutral-600"
                  )}
                >
                  {busy === `lock-${d.id}` ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : d.locked ? (
                    <Lock className="h-4.5 w-4.5" />
                  ) : (
                    <LockOpen className="h-4.5 w-4.5" />
                  )}
                </button>
                {busy === d.id ? (
                  <Loader2 className="h-5 w-5 animate-spin text-neutral-400" />
                ) : d.status === "IN_REVIEW" ? (
                  <>
                    <button
                      type="button"
                      onClick={() => decide(d.id, "VERIFIED")}
                      title="Verify document"
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-green-50 text-green-600 transition-colors hover:bg-green-100"
                    >
                      <Check className="h-4.5 w-4.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => decide(d.id, "NOT_VERIFIED")}
                      title="Reject document"
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-red-50 text-red-600 transition-colors hover:bg-red-100"
                    >
                      <X className="h-4.5 w-4.5" />
                    </button>
                  </>
                ) : (
                  <select
                    defaultValue=""
                    onChange={(e) => { if (e.target.value) decide(d.id, e.target.value as DocStatus); e.target.value = ""; }}
                    className={selectCls}
                    aria-label={`Change status of ${d.fileName}`}
                  >
                    <option value="" disabled>Move to…</option>
                    {d.status !== "IN_REVIEW" && <option value="IN_REVIEW">back to review</option>}
                    {d.status !== "VERIFIED" && <option value="VERIFIED">verified</option>}
                    {d.status !== "NOT_VERIFIED" && <option value="NOT_VERIFIED">rejected</option>}
                  </select>
                )}
              </div>
            </li>
          );
        })}
      </ul>
      )}

      {preview && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setPreview(null)}
          onKeyDown={(e) => { if (e.key === "Escape") setPreview(null); }}
        >
          <div
            className="max-h-[85vh] w-full max-w-3xl overflow-auto rounded-2xl bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3">
              <div>
                <p className="text-sm font-bold">{preview.kindLabel}</p>
                <p className="text-xs text-muted-foreground">{preview.fileName} · {preview.owner}</p>
              </div>
              <button type="button" onClick={() => setPreview(null)} className="rounded-lg p-2 text-neutral-400 hover:bg-neutral-100">
                <X className="h-5 w-5" />
              </button>
            </div>
            {(preview.mimeType ?? "").startsWith("image/") ? (
              <img src={preview.url} alt={preview.fileName} className="w-full rounded-xl" />
            ) : preview.mimeType === "application/pdf" ? (
              <iframe src={preview.url} title={preview.fileName} className="h-[65vh] w-full rounded-xl border" />
            ) : (
              <p className="py-8 text-center text-sm text-muted-foreground">No preview available — open the file directly.</p>
            )}
            <div className="flex justify-end gap-2 pt-3">
              <a
                href={preview.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl px-4 py-2 text-sm font-semibold text-neutral-600 hover:bg-neutral-100"
              >
                Open original
              </a>
              <button
                type="button"
                onClick={() => { decide(preview.id, "NOT_VERIFIED"); setPreview(null); }}
                className="rounded-xl bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
              >
                Reject
              </button>
              <button
                type="button"
                onClick={() => { decide(preview.id, "VERIFIED"); setPreview(null); }}
                className="rounded-xl bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
              >
                Verify
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
