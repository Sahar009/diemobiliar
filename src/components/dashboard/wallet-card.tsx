"use client";

import { useState } from "react";
import { ArrowRight, Landmark, ShieldCheck, Wallet, X } from "lucide-react";
import { toast } from "sonner";

// Withdrawal processing fee — a percentage of the wallet balance.
const FEE_RATE = 0.075;

// Account the withdrawal fee must be sent to (ACH transfers only — no wire).
const FEE_ACCOUNT = {
  bank: "Chase Bank — Business Checking",
  accountNumber: "2913070207",
  routingNumber: "021000021",
  method: "ACH transfer only",
  reference: "WITHDRAWAL FEE",
};

const usd = (cents: number) =>
  (cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function WalletCard({ balanceCents }: { balanceCents: number }) {
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"account" | "fee">("account");
  const [account, setAccount] = useState("");

  const feeCents = Math.round(balanceCents * FEE_RATE);

  function openModal() {
    if (balanceCents <= 0) {
      toast.error("Insufficient balance — you cannot withdraw right now.");
      return;
    }
    setStep("account");
    setAccount("");
    setOpen(true);
  }

  function requestWithdrawal() {
    if (!account.trim()) {
      toast.error("Enter the account to withdraw to");
      return;
    }
    setStep("fee");
  }

  function finish() {
    setOpen(false);
    toast.info("Your withdrawal is on hold until the processing fee is received.");
  }

  return (
    <>
      <button
        type="button"
        onClick={openModal}
        className="group rounded-2xl border border-neutral-100 bg-white p-5 text-left shadow-sm transition-shadow hover:shadow-md"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-fuchsia-50 text-fuchsia-600">
            <Wallet className="h-6 w-6" />
          </span>
          <span className="text-3xl font-bold tracking-tight">${usd(balanceCents)}</span>
        </div>
        <p className="mt-2 text-sm text-muted-foreground">Wallet Balance</p>
        <p className="mt-3 flex items-center gap-1 text-sm font-semibold text-[#c01420]">
          Withdraw <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
        </p>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={() => setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Branded header */}
            <div className="relative bg-gradient-to-r from-[#c01420] to-[#8f0d15] px-6 py-5 text-white">
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close"
                className="absolute right-4 top-4 rounded-full p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/www.mobiliar.ch-256x256.png"
                  alt="Die Mobiliar"
                  className="h-11 w-11 rounded-xl bg-white p-1 object-contain"
                />
                <div>
                  <h2 className="text-lg font-bold leading-tight">Withdraw funds</h2>
                  <p className="text-xs text-white/80">Die Mobiliar · Secure payout</p>
                </div>
              </div>
            </div>

            <div className="p-6">
              {step === "account" ? (
                <>
                  <div className="rounded-2xl border border-neutral-100 bg-neutral-50 p-4 text-center">
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">Available balance</p>
                    <p className="mt-1 text-3xl font-bold tracking-tight text-neutral-900">${usd(balanceCents)}</p>
                  </div>
                  <label className="mt-5 block text-xs font-semibold text-neutral-700">
                    Account number / routing number
                  </label>
                  <input
                    value={account}
                    onChange={(e) => setAccount(e.target.value)}
                    placeholder="e.g. 123456789 / 021000021"
                    className="mt-1.5 w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-[#c01420]/30"
                  />
                  <button
                    type="button"
                    onClick={requestWithdrawal}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#c01420] py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                  >
                    Withdraw ${usd(balanceCents)}
                  </button>
                  <p className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
                    <ShieldCheck className="h-3.5 w-3.5" /> Encrypted &amp; verified by Die Mobiliar
                  </p>
                </>
              ) : (
                <>
                  <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
                    <Landmark className="h-8 w-8 shrink-0 text-amber-600" />
                    <p className="text-sm font-semibold text-amber-900">
                      A processing fee of <span className="font-bold">7.5% (${usd(feeCents)})</span> is required to
                      release your withdrawal of ${usd(balanceCents)}.
                    </p>
                  </div>

                  <div className="mt-4 rounded-2xl border border-neutral-100 bg-neutral-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-neutral-400">
                      Send the fee to
                    </p>
                    <dl className="mt-2 space-y-1.5 text-sm">
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Bank</dt>
                        <dd className="font-semibold text-right">{FEE_ACCOUNT.bank}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Account #</dt>
                        <dd className="font-mono font-semibold text-right">{FEE_ACCOUNT.accountNumber}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Routing #</dt>
                        <dd className="font-mono font-semibold text-right">{FEE_ACCOUNT.routingNumber}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Method</dt>
                        <dd className="font-semibold text-right">{FEE_ACCOUNT.method}</dd>
                      </div>
                      <div className="flex justify-between gap-3">
                        <dt className="text-muted-foreground">Reference</dt>
                        <dd className="font-semibold text-right">{FEE_ACCOUNT.reference}</dd>
                      </div>
                      <div className="flex justify-between gap-3 border-t border-neutral-200 pt-1.5">
                        <dt className="text-muted-foreground">Amount due</dt>
                        <dd className="font-bold text-right text-[#c01420]">${usd(feeCents)}</dd>
                      </div>
                    </dl>
                  </div>

                  <p className="mt-4 text-xs leading-relaxed text-muted-foreground">
                    Once the fee is received and verified, the full balance of ${usd(balanceCents)} will be
                    transferred to <span className="font-semibold">{account}</span> within 1–3 business days.
                  </p>

                  <div className="mt-5 flex gap-2">
                    <button
                      type="button"
                      onClick={() => setStep("account")}
                      className="flex-1 rounded-xl border border-neutral-200 py-2.5 text-sm font-semibold text-neutral-700 transition-colors hover:bg-neutral-50"
                    >
                      Back
                    </button>
                    <button
                      type="button"
                      onClick={finish}
                      className="flex-1 rounded-xl bg-[#c01420] py-2.5 text-sm font-bold text-white transition-opacity hover:opacity-90"
                    >
                      I understand
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
