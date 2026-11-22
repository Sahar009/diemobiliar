"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";

export function ApplicationActions({ applicationId, status }: { applicationId: string; status: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"submit" | "cancel" | null>(null);

  async function act(action: "submit" | "cancel") {
    setBusy(action);
    try {
      const res = await fetch(
        action === "submit" ? `/api/v1/applications/${applicationId}/submit` : `/api/v1/applications/${applicationId}`,
        { method: action === "submit" ? "POST" : "DELETE" }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message ?? "Action failed");
        return;
      }
      toast.success(action === "submit" ? "Application submitted for review" : "Application cancelled");
      router.refresh();
    } finally {
      setBusy(null);
    }
  }

  return (
    <div className="flex gap-2">
      {status === "DRAFT" && (
        <Button size="sm" className="bg-brand hover:bg-brand/90" onClick={() => act("submit")} disabled={busy !== null}>
          {busy === "submit" ? "Submitting…" : "Submit application"}
        </Button>
      )}
      {(status === "DRAFT" || status === "SUBMITTED") && (
        <Button size="sm" variant="outline" onClick={() => act("cancel")} disabled={busy !== null}>
          {busy === "cancel" ? "Cancelling…" : "Cancel"}
        </Button>
      )}
    </div>
  );
}
