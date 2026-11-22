"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function QuoteActions({ quoteId, status }: { quoteId: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"apply" | "delete" | null>(null);

  function apply() {
    router.push(`/apply?quote=${quoteId}`);
  }

  async function remove() {
    setBusy("delete");
    try {
      const res = await fetch(`/api/v1/quotes/${quoteId}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message ?? "Could not delete quote");
        return;
      }
      toast.success("Quote deleted");
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex gap-2">
      {status === "ACTIVE" && (
        <Button size="sm" className="bg-brand hover:bg-brand/90" onClick={apply} disabled={busy !== null}>
          {busy === "apply" ? "Applying…" : "Apply now"}
        </Button>
      )}
      {status !== "CONVERTED" && (
        <Button size="sm" variant="outline" onClick={remove} disabled={busy !== null}>
          {busy === "delete" ? "Deleting…" : "Delete"}
        </Button>
      )}
    </div>
  );
}
