"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  BadgeCheck, Eye, EyeOff, KeyRound, Laptop, Loader2, LogOut,
  PenLine, Save, ShieldCheck, Smartphone, Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AvatarUploader } from "@/components/dashboard/avatar-uploader";
import { cn } from "@/lib/utils";

export type ProfileUser = {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  phone: string | null;
  dateOfBirth: string | null;
  addressLine1: string | null;
  addressLine2: string | null;
  postalCode: string | null;
  city: string | null;
  canton: string | null;
  country: string;
  language: string;
  emailVerifiedAt: string | null;
  lastLoginAt: string | null;
  status: string;
  createdAt: string;
};

type SessionRow = { id: string; userAgent: string | null; ipAddress: string | null; createdAt: string; lastUsedAt: string };

const inputCls =
  "w-full rounded-xl border border-neutral-200 bg-white px-3.5 py-2.5 text-sm outline-none transition-shadow focus:ring-2 focus:ring-[#c01420]/30";

export function ProfileForms({ user }: { user: ProfileUser }) {
  const router = useRouter();
  const initials = `${user.firstName} ${user.lastName}`
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const [form, setForm] = useState(() => ({
    firstName: user.firstName,
    lastName: user.lastName,
    phone: user.phone ?? "",
    dateOfBirth: user.dateOfBirth ? user.dateOfBirth.slice(0, 10) : "",
    addressLine1: user.addressLine1 ?? "",
    addressLine2: user.addressLine2 ?? "",
    postalCode: user.postalCode ?? "",
    city: user.city ?? "",
    canton: user.canton ?? "",
    country: user.country ?? "CH",
    language: user.language ?? "de",
  }));
  const [saving, setSaving] = useState(false);

  const [pw, setPw] = useState({ current: "", next: "", confirm: "" });
  const [pwBusy, setPwBusy] = useState(false);
  const [showPw, setShowPw] = useState(false);

  const [sessions, setSessions] = useState<SessionRow[] | null>(null);
  const [sessionsBusy, setSessionsBusy] = useState<string | "all" | null>(null);

  useEffect(() => {
    fetch("/api/v1/auth/sessions")
      .then((r) => r.json())
      .then((j) => { if (j.success) setSessions(j.data); })
      .catch(() => setSessions([]));
  }, []);

  function set<K extends keyof typeof form>(k: K, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/v1/auth/me", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: form.firstName,
          lastName: form.lastName,
          phone: form.phone || null,
          dateOfBirth: form.dateOfBirth || null,
          addressLine1: form.addressLine1 || null,
          addressLine2: form.addressLine2 || null,
          postalCode: form.postalCode || null,
          city: form.city || null,
          canton: form.canton || null,
          country: form.country || "CH",
          language: form.language,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message ?? "Could not save profile");
      toast.success("Profile saved");
      router.refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    if (pw.next !== pw.confirm) {
      toast.error("New passwords do not match");
      return;
    }
    setPwBusy(true);
    try {
      const res = await fetch("/api/v1/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: pw.current, newPassword: pw.next }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) throw new Error(json.message ?? "Could not change password");
      toast.success("Password changed — sign in again");
      setTimeout(() => router.push("/login"), 900);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not change password");
      setPwBusy(false);
    }
  }

  async function revoke(id: string) {
    setSessionsBusy(id);
    const res = await fetch("/api/v1/auth/sessions", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId: id }),
    });
    const json = await res.json();
    if (res.ok && json.success) setSessions((s) => s?.filter((x) => x.id !== id) ?? []);
    else toast.error(json.message ?? "Could not revoke session");
    setSessionsBusy(null);
  }

  async function signOutAll() {
    setSessionsBusy("all");
    const res = await fetch("/api/v1/auth/logout-all", { method: "POST" });
    const json = await res.json().catch(() => null);
    if (res.ok) router.push("/login");
    else {
      toast.error(json?.message ?? "Could not sign out everywhere");
      setSessionsBusy(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Personal details + address */}
      <form onSubmit={saveProfile} className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm">
        <div className="flex items-center justify-between">
          <h2 className="border-l-4 border-[#c01420] pl-3 text-lg font-bold">Personal details</h2>
          {user.emailVerifiedAt && (
            <span className="inline-flex items-center gap-1 rounded-full bg-green-50 px-2.5 py-1 text-[11px] font-semibold text-green-700">
              <BadgeCheck className="h-3.5 w-3.5" /> Email verified
            </span>
          )}
        </div>

        <div className="mt-5 flex items-center gap-4 rounded-xl border border-dashed border-neutral-200 bg-neutral-50/60 p-4">
          <AvatarUploader userId={user.id} initials={initials} avatarUrl={user.avatarUrl} />
          <div>
            <p className="text-sm font-bold">Profile photo</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Click the photo to upload or replace it — shown across your dashboard.
            </p>
          </div>
        </div>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="First name" value={form.firstName} onChange={(v) => set("firstName", v)} required />
          <Field label="Last name" value={form.lastName} onChange={(v) => set("lastName", v)} required />
          <Field label="Email" value={user.email} disabled />
          <Field label="Phone" value={form.phone} onChange={(v) => set("phone", v)} placeholder="+41 …" />
          <Field label="Date of birth" type="date" value={form.dateOfBirth} onChange={(v) => set("dateOfBirth", v)} />
          <Field label="Preferred language" type="select" value={form.language} onChange={(v) => set("language", v)}
            options={[["de", "Deutsch"], ["fr", "Français"], ["it", "Italiano"], ["en", "English"]]} />
        </div>

        <h3 className="mt-6 border-t border-neutral-100 pt-5 text-sm font-bold text-neutral-700">Address</h3>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Street & no." value={form.addressLine1} onChange={(v) => set("addressLine1", v)} />
          <Field label="Address line 2" value={form.addressLine2} onChange={(v) => set("addressLine2", v)} />
          <Field label="Postal code" value={form.postalCode} onChange={(v) => set("postalCode", v)} />
          <Field label="City" value={form.city} onChange={(v) => set("city", v)} />
          <Field label="Canton" value={form.canton} onChange={(v) => set("canton", v)} placeholder="ZH" />
          <Field label="Country" value={form.country} onChange={(v) => set("country", v)} />
        </div>

        <div className="mt-6 flex justify-end">
          <Button type="submit" disabled={saving} className="bg-[#c01420] hover:bg-[#a50f1a]">
            {saving ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Save className="mr-1 h-4 w-4" />}
            Save changes
          </Button>
        </div>
      </form>

      {/* Change password */}
      <form onSubmit={changePassword} className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm" style={{ animationDelay: "60ms" }}>
        <h2 className="flex items-center gap-2 border-l-4 border-[#c01420] pl-3 text-lg font-bold">
          <KeyRound className="h-4.5 w-4.5 text-[#c01420]" /> Change password
        </h2>
        <p className="mt-2 pl-3 text-xs text-muted-foreground">
          All other sessions are signed out after a password change — you'll need to log in again.
        </p>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <Field label="Current password" type={showPw ? "text" : "password"} value={pw.current} onChange={(v) => setPw((p) => ({ ...p, current: v }))} required />
          <Field label="New password (min. 8)" type={showPw ? "text" : "password"} value={pw.next} onChange={(v) => setPw((p) => ({ ...p, next: v }))} required />
          <div className="relative">
            <Field label="Confirm new password" type={showPw ? "text" : "password"} value={pw.confirm} onChange={(v) => setPw((p) => ({ ...p, confirm: v }))} required />
            <button
              type="button"
              onClick={() => setShowPw((s) => !s)}
              className="absolute right-3 top-8 text-neutral-400 hover:text-neutral-600"
              aria-label={showPw ? "Hide passwords" : "Show passwords"}
            >
              {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <Button type="submit" variant="outline" disabled={pwBusy} className="border-[#c01420]/30 text-[#c01420] hover:bg-[#c01420]/5">
            {pwBusy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-1 h-4 w-4" />}
            Update password
          </Button>
        </div>
      </form>

      {/* Sessions */}
      {/* <section className="doc-item rounded-2xl border border-neutral-100 bg-white p-5 shadow-sm" style={{ animationDelay: "120ms" }}>
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 border-l-4 border-[#c01420] pl-3 text-lg font-bold">
            <Laptop className="h-4.5 w-4.5 text-[#c01420]" /> Active sessions
          </h2>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={sessionsBusy === "all"}
            onClick={signOutAll}
            className="border-red-200 text-red-600 hover:bg-red-50"
          >
            {sessionsBusy === "all" ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <LogOut className="mr-1 h-4 w-4" />}
            Sign out everywhere
          </Button>
        </div>
        {sessions === null ? (
          <p className="py-6 text-center text-sm text-muted-foreground">
            <Loader2 className="mx-auto h-5 w-5 animate-spin text-neutral-300" />
          </p>
        ) : sessions.length === 0 ? (
          <p className="py-6 text-center text-sm text-muted-foreground">No active sessions found.</p>
        ) : (
          <ul className="mt-4 divide-y divide-neutral-100">
            {sessions.map((s) => {
              const mobile = /mobile|android|iphone/i.test(s.userAgent ?? "");
              const Icon = mobile ? Smartphone : Laptop;
              return (
                <li key={s.id} className="flex items-center gap-3 py-3">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600">
                    <Icon className="h-4.5 w-4.5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{s.userAgent ?? "Unknown device"}</p>
                    <p className="text-xs text-muted-foreground">
                      {s.ipAddress ?? "unknown IP"} · signed in {new Date(s.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => revoke(s.id)}
                    disabled={sessionsBusy === s.id}
                    className="shrink-0 rounded-lg p-2 text-neutral-400 transition-colors hover:bg-red-50 hover:text-red-600"
                    aria-label="Revoke session"
                  >
                    {sessionsBusy === s.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section> */}
    </div>
  );
}

function Field({
  label, value, onChange, type = "text", placeholder, required, disabled, options,
}: {
  label: string;
  value: string;
  onChange?: (v: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  options?: [string, string][];
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-neutral-600">{label}</span>
      {options ? (
        <select value={value} onChange={(e) => onChange?.(e.target.value)} className={inputCls} disabled={disabled}>
          {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          required={required}
          disabled={disabled}
          className={cn(inputCls, disabled && "cursor-not-allowed bg-neutral-50 text-neutral-500")}
        />
      )}
    </label>
  );
}
