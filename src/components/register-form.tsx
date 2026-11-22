"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileText } from "lucide-react";
import { toast } from "sonner";
import { useI18n } from "@/lib/i18n";

export function RegisterForm() {
  const router = useRouter();
  const { t } = useI18n();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phone: "", password: "" });
  const [terms, setTerms] = useState(false);
  const [loading, setLoading] = useState(false);

  function set(k: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm({ ...form, [k]: e.target.value });
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("/api/v1/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.error?.message ?? "Registration failed");
        return;
      }
      toast.success("Account created! Please sign in.");
      router.push("/login");
    } finally {
      setLoading(false);
    }
  }

  const labelClass = "mb-1.5 block text-xs font-medium text-foreground";
  const inputClass =
    "w-full rounded-md border border-neutral-300 bg-white px-3 py-2.5 text-sm outline-none transition-colors focus:border-brand";

  const rules = [t("auth.ruleCase"), t("auth.ruleSpecial"), t("auth.ruleLength")];

  return (
    <div>
      <h1 className="font-sans text-2xl text-brand">{t("auth.regTitle")}</h1>

      <form onSubmit={onSubmit} className="mt-8 space-y-5">
        <div>
          <label htmlFor="firstName" className={labelClass}>
            {t("auth.firstName")}
          </label>
          <input id="firstName" required value={form.firstName} onChange={set("firstName")} className={inputClass} />
        </div>

        <div>
          <label htmlFor="lastName" className={labelClass}>
            {t("auth.lastName")}
          </label>
          <input id="lastName" required value={form.lastName} onChange={set("lastName")} className={inputClass} />
        </div>

        <div>
          <label htmlFor="email" className={labelClass}>
            {t("auth.email")}
          </label>
          <input
            id="email"
            type="email"
            required
            placeholder={t("auth.emailPlaceholder")}
            value={form.email}
            onChange={set("email")}
            className={`${inputClass} placeholder:text-neutral-300`}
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
            minLength={8}
            value={form.password}
            onChange={set("password")}
            className={inputClass}
          />
          <div className="mt-2 flex gap-2">
            {rules.map((rule) => (
              <span
                key={rule}
                className="flex-1 rounded-md border border-neutral-200 px-2 py-1.5 text-center text-[10px] text-muted-foreground"
              >
                {rule}
              </span>
            ))}
          </div>
        </div>

        <label className="flex items-center justify-between gap-3 rounded-md border border-neutral-200 px-4 py-3.5">
          <span className="flex items-center gap-3">
            <input
              type="checkbox"
              required
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              className="h-4 w-4 accent-brand"
            />
            <span className="text-xs font-semibold text-foreground">{t("auth.terms")}</span>
          </span>
          <FileText className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        </label>

        <div className="mx-auto flex max-w-xs items-center justify-center gap-3 pt-4">
          <button
            type="button"
            onClick={() => router.push("/")}
            className="flex-1 rounded-full border border-neutral-300 py-2.5 text-xs font-medium text-foreground transition-colors hover:bg-neutral-50"
          >
            {t("auth.cancel")}
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex-1 rounded-full bg-brand py-2.5 text-xs font-semibold text-white transition-colors hover:bg-brand/90 disabled:opacity-60"
          >
            {loading ? t("auth.creating") : t("auth.next")}
          </button>
        </div>
      </form>
    </div>
  );
}
