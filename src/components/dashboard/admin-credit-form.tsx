"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Wallet } from "lucide-react";
import { toast } from "sonner";

export function AdminCreditForm({ userId, balanceCents }: { userId: string; balanceCents: number }) {
  const router = useRouter();
  const [amount, setAmount] = useState("");
  const [busy, setBusy] = useState(false);

  async function credit() {
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      toast.error("Enter a positive amount");
      return;
    }
    setBusy(true);
    const res = await fetch("/api/v1/admin/users/credit", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, amount: parsed }),
    });
    const json = await res.json().catch(() => null);
    if (res.ok) {
      toast.success(`Credited $${parsed.toFixed(2)}`);
      setAmount("");
      router.refresh();
    } else {
      // Prefer the first field-level error (e.g. "Too big: expected number to be <=...") over the generic message.
      toast.error(json?.errors?.[0]?.message ?? json?.message ?? "Could not credit user");
    }
    setBusy(false);
  }

  return (
    <div className="mt-4 rounded-xl bg-neutral-50 p-4">
      <div className="flex items-center gap-2">
        <Wallet className="h-4 w-4 text-[#c01420]" />
        <p className="text-sm font-bold">Wallet balance</p>
        <p className="ml-auto text-lg font-bold text-[#c01420]">
          ${(balanceCents / 100).toFixed(2)}
        </p>
      </div>
      <div className="mt-3 flex gap-2">
        <div className="relative flex-1">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm font-semibold text-neutral-400">$</span>
          <input
            type="number"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            className="w-full rounded-xl border border-neutral-200 bg-white py-2 pl-7 pr-3 text-sm outline-none transition-shadow focus:ring-2 focus:ring-[#c01420]/30"
          />
        </div>
        <button
          type="button"
          onClick={credit}
          disabled={busy}
          className="inline-flex items-center gap-1.5 rounded-xl bg-[#c01420] px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
          Credit
        </button>
      </div>
      <p className="mt-2 text-[11px] text-muted-foreground">
        The user is notified automatically and sees the new balance on their dashboard.
      </p>
    </div>
  );
}
