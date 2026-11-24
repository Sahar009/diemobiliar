"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";

function SwissFlag({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" className={className} aria-hidden>
      <rect width="20" height="20" rx="3" fill="#E2001A" />
      <rect x="8.2" y="4" width="3.6" height="12" fill="#fff" />
      <rect x="4" y="8.2" width="12" height="3.6" fill="#fff" />
    </svg>
  );
}

export function LoginForm() {
  const router = useRouter();
  const { t } = useI18n();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message ?? "Login failed");
        return;
      }
      toast.success("Welcome back!");
      router.push("/dashboard");
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  async function onPasskey() {
    if (typeof window === "undefined" || !window.PublicKeyCredential) {
      toast.error("Passkeys aren't supported on this device or browser");
      return;
    }
    try {
      const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      if (!available) {
        toast.error("No passkey-capable authenticator found on this device");
        return;
      }
      toast.info("Passkey sign-in isn't set up for your account yet — use email & password");
    } catch {
      toast.error("Passkeys aren't supported on this device or browser");
    }
  }

  function onSwissId() {
    toast.info("SwissID sign-in isn't available yet — please use email & password");
  }

  const labelClass = "mb-1.5 block text-xs font-medium text-foreground";
  const inputClass =
    "w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand";

  return (
    <div>
      <h1 className="font-sans text-2xl text-brand">{t("auth.title")}</h1>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="email" className={labelClass}>
            {t("auth.email")}
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="password" className={labelClass}>
            {t("auth.password")}
          </label>
          <input
            id="password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={inputClass}
          />
          <div className="mt-1.5 text-right">
            <Link href="/contact" className="text-xs text-brand hover:underline">
              {t("auth.forgot")}
            </Link>
          </div>
        </div>

        <div className="mx-auto max-w-xs space-y-3 pt-2">
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-brand py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand/90 disabled:opacity-60"
          >
            {loading ? t("auth.submitting") : t("auth.submit")}
          </button>
          <button
            type="button"
            onClick={onPasskey}
            disabled={loading}
            className="w-full rounded-full border border-brand/60 py-2.5 text-xs font-medium text-brand transition-colors hover:bg-brand/5 disabled:opacity-60"
          >
            {t("auth.passkey")}
          </button>
          <button
            type="button"
            onClick={onSwissId}
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-neutral-300 py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-neutral-50 disabled:opacity-60"
          >
            {t("auth.swissid")}
            <SwissFlag className="h-4 w-4" />
            SwissID
          </button>
        </div>
      </form>

      <div className="mx-auto mt-10 max-w-xs">
        <div className="flex items-center gap-3">
          <span className="h-px flex-1 bg-neutral-200" />
          <span className="text-[11px] font-medium text-foreground">{t("auth.noId")}</span>
          <span className="h-px flex-1 bg-neutral-200" />
        </div>
        <Link
          href="/register"
          className="mt-4 block w-full rounded-full border border-neutral-300 py-2.5 text-center text-xs font-medium text-foreground transition-colors hover:bg-neutral-50"
        >
          {t("auth.register")}
        </Link>
      </div>
    </div>
  );
}
