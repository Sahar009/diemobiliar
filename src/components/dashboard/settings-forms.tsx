"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Globe, Loader2, LogOut, PenLine, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export function SettingsForms({ language }: { language: string }) {
  const router = useRouter();
  const [lang, setLang] = useState(language);
  const [savingLang, setSavingLang] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  async function saveLanguage(v: string) {
    setLang(v);
    setSavingLang(true);
    try {
      const res = await fetch("/api/v1/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ language: v }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message ?? "Could not save");
      toast.success("Language preference saved");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save");
    } finally {
      setSavingLang(false);
    }
  }

  async function signOutAll() {
    setSigningOut(true);
    const res = await fetch("/api/v1/auth/logout-all", { method: "POST" });
    if (res.ok) {
      router.push("/login");
    } else {
      const json = await res.json().catch(() => null);
      toast.error(json?.message ?? "Could not sign out everywhere");
      setSigningOut(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Language */}
      <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 border-l-4 border-[#c01420] pl-3 text-lg font-bold">
          <Globe className="h-4.5 w-4.5 text-[#c01420]" /> Language
        </h2>
        <p className="mt-2 pl-3 text-xs text-muted-foreground">
          Used for correspondence and portal language.
        </p>
        <div className="mt-4 flex items-center gap-3">
          <select
            value={lang}
            onChange={(e) => saveLanguage(e.target.value)}
            disabled={savingLang}
            className="w-56 rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-[#c01420]/30"
          >
            <option value="de">Deutsch</option>
            <option value="fr">Français</option>
            <option value="it">Italiano</option>
            <option value="en">English</option>
          </select>
          {savingLang && <Loader2 className="h-4 w-4 animate-spin text-neutral-400" />}
        </div>
      </section>

      {/* Account */}
      <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm" style={{ animationDelay: "60ms" }}>
        <h2 className="flex items-center gap-2 border-l-4 border-[#c01420] pl-3 text-lg font-bold">
          <ShieldCheck className="h-4.5 w-4.5 text-[#c01420]" /> Account
        </h2>
        <ul className="mt-4 divide-y divide-neutral-100">
          <li className="flex items-center justify-between py-3.5">
            <div>
              <p className="text-sm font-semibold">Edit profile & password</p>
              <p className="text-xs text-muted-foreground">Name, contact, address, password, active sessions.</p>
            </div>
            <Link
              href="/dashboard/profile"
              className="inline-flex items-center gap-1 rounded-lg bg-[#c01420] px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-[#a50f1a]"
            >
              <PenLine className="h-3.5 w-3.5" /> Open <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </li>
          <li className="flex items-center justify-between py-3.5">
            <div>
              <p className="text-sm font-semibold">Sign out on all devices</p>
              <p className="text-xs text-muted-foreground">Revokes every active session, including this one.</p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={signingOut}
              onClick={signOutAll}
              className="border-red-200 text-red-600 hover:bg-red-50"
            >
              {signingOut ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <LogOut className="mr-1 h-4 w-4" />}
              Sign out everywhere
            </Button>
          </li>
        </ul>
      </section>
    </div>
  );
}
