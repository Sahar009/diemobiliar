"use client";

import { useEffect, useState } from "react";
import { FileCheck, FileClock, FileText, FileX2, Lock, X, ZoomIn } from "lucide-react";
import { toast } from "sonner";
import { DOC_STATUS_META, type DocStatus } from "@/lib/application-types";
import { cn } from "@/lib/utils";

export type DocListItem = {
  id: string;
  fileName: string;
  url: string;
  kindLabel: string;
  status: DocStatus;
  locked: boolean;
  mimeType: string;
  appLabel: string | null;
  date: string;
};

const STATUS_ICONS = { IN_REVIEW: FileClock, VERIFIED: FileCheck, NOT_VERIFIED: FileX2 } as const;

export function DocList({ items }: { items: DocListItem[] }) {
  const [viewing, setViewing] = useState<DocListItem | null>(null);

  useEffect(() => {
    if (!viewing) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setViewing(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [viewing]);

  return (
    <>
      <ul className="mt-4 divide-y divide-neutral-100">
        {items.map((d, i) => {
          const meta = DOC_STATUS_META[d.status] ?? DOC_STATUS_META.IN_REVIEW;
          const StatusIcon = STATUS_ICONS[d.status] ?? FileClock;
          const isImage = d.mimeType.startsWith("image/");
          return (
            <li key={d.id} className="doc-item flex items-center gap-4 py-3.5" style={{ animationDelay: `${i * 40}ms` }}>
              <button
                type="button"
                onClick={() => d.locked ? toast.info("This document has been locked by our team.") : setViewing(d)}
                className={cn(
                  "group relative flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-xl transition-transform",
                  d.locked ? "cursor-not-allowed bg-neutral-200 text-neutral-500" : "bg-brand/10 text-brand hover:scale-105"
                )}
                aria-label={d.locked ? `${d.kindLabel} is locked` : `View ${d.kindLabel}`}
              >
                {d.locked ? (
                  <Lock className="h-6 w-6" />
                ) : isImage ? (
                  <img src={d.url} alt="" className="h-full w-full object-cover" loading="lazy" />
                ) : (
                  <FileText className="h-6 w-6" />
                )}
                {!d.locked && (
                  <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                    <ZoomIn className="h-4.5 w-4.5 text-white" />
                  </span>
                )}
              </button>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{d.kindLabel}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {d.fileName}
                  {d.appLabel ? ` · ${d.appLabel}` : ""}
                  {" · "}{d.date}
                </p>
              </div>
              {d.locked && (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-neutral-800 px-2.5 py-1 text-[11px] font-semibold text-white">
                  <Lock className="h-3 w-3" /> Locked
                </span>
              )}
              <span className={cn("hidden shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold sm:inline-flex", meta.badge)}>
                <StatusIcon className="h-3.5 w-3.5" />
                {meta.label}
              </span>
            </li>
          );
        })}
      </ul>

      {/* Modal viewer */}
      {viewing && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={() => setViewing(null)}
        >
          <div
            className="doc-item w-full max-w-3xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 border-b border-neutral-100 px-5 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-bold">{viewing.kindLabel}</p>
                <p className="truncate text-xs text-muted-foreground">{viewing.fileName}</p>
              </div>
              <span className={cn("inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold", DOC_STATUS_META[viewing.status]?.badge)}>
                {DOC_STATUS_META[viewing.status]?.label}
              </span>
              <a
                href={viewing.url}
                target="_blank"
                rel="noreferrer"
                className="shrink-0 rounded-lg bg-[#c01420] px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#a50f1a]"
              >
                Open original
              </a>
              <button
                type="button"
                onClick={() => setViewing(null)}
                className="shrink-0 rounded-lg p-2 text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700"
                aria-label="Close"
              >
                <X className="h-4.5 w-4.5" />
              </button>
            </div>
            <div className="flex max-h-[70vh] items-center justify-center bg-neutral-50">
              {viewing.mimeType.startsWith("image/") ? (
                <img src={viewing.url} alt={viewing.fileName} className="max-h-[70vh] w-auto max-w-full object-contain" />
              ) : viewing.mimeType === "application/pdf" ? (
                <iframe src={viewing.url} title={viewing.fileName} className="h-[70vh] w-full" />
              ) : (
                <div className="py-14 text-center">
                  <FileText className="mx-auto h-10 w-10 text-neutral-300" />
                  <p className="mt-3 text-sm text-muted-foreground">Preview not available — use Open original.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
