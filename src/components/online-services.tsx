"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight, ArrowUpRight, Phone, Car, Home as HomeIcon, HeartPulse,
  Umbrella, Plane, Briefcase, Building2, X,
} from "lucide-react";
import { Dialog, DialogContent, DialogClose, DialogTitle } from "@/components/ui/dialog";
import { categories, products } from "@/lib/demo-data";
import { useI18n } from "@/lib/i18n";

// ─── Line-art style icons for the big cards ────────────────────────────────

function CalculatorIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 64" fill="none" stroke="currentColor" strokeWidth="2" className={className} aria-hidden>
      <rect x="8" y="4" width="32" height="56" rx="3" />
      <rect x="14" y="12" width="20" height="10" rx="1.5" />
      <circle cx="16" cy="32" r="2.5" /><circle cx="24" cy="32" r="2.5" /><circle cx="32" cy="32" r="2.5" />
      <circle cx="16" cy="41" r="2.5" /><circle cx="24" cy="41" r="2.5" />
      <rect x="30" y="38" width="5" height="15" rx="2.5" />
      <circle cx="16" cy="50" r="2.5" /><circle cx="24" cy="50" r="2.5" />
    </svg>
  );
}

function BrokenGlassIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 80 64" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" className={className} aria-hidden>
      <path d="M10 20 L24 8 L38 14 L30 30 L14 36 Z" />
      <path d="M70 22 L58 10 L46 16 L54 32 L68 34 Z" />
      <path d="M38 44 L46 38 L52 46 L44 54 Z" />
      <path d="M30 10 L34 2" /><path d="M50 8 L54 3" /><path d="M64 40 L70 44" /><path d="M16 42 L10 46" />
    </svg>
  );
}

const productIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  "motor-mobility": Car,
  "home-property": HomeIcon,
  "personal-liability": Umbrella,
  "health-wellbeing": HeartPulse,
  "travel": Plane,
  "business-enterprise": Briefcase,
};

// ─── Section ────────────────────────────────────────────────────────────────

export function OnlineServices() {
  const { t } = useI18n();
  const [calcOpen, setCalcOpen] = useState(false);

  const serviceLinks = [
    { label: t("services.address"), href: "/contact" },
    { label: t("services.policy"), href: "/dashboard" },
  ];

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6" id="online-services">
      <h2 className="font-serif text-3xl tracking-tight text-foreground sm:text-4xl">
        {t("services.title")}
      </h2>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_1.1fr_0.8fr]">
        {/* Premium calculator card */}
        <button
          type="button"
          onClick={() => setCalcOpen(true)}
          className="group flex flex-col overflow-hidden rounded-lg text-left shadow-sm transition-shadow hover:shadow-lg"
        >
          <span className="flex min-h-72 flex-col items-center justify-center gap-6 bg-[#007a8a] px-8 py-10 text-white sm:min-h-80">
            <span className="font-serif text-center text-2xl leading-snug">
              {t("services.premiumTitle")}
            </span>
            <CalculatorIcon className="h-28 w-20 text-white" />
          </span>
          <span className="flex items-center justify-between bg-white px-6 py-4 font-semibold text-[#007a8a]">
            {t("services.premiumCta")}
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </span>
        </button>

        {/* Report damage card */}
        <Link
          href="/dashboard"
          className="group flex flex-col overflow-hidden rounded-lg shadow-sm transition-shadow hover:shadow-lg"
        >
          <span className="flex min-h-72 flex-col items-center justify-center gap-6 bg-[#00895e] px-8 py-10 text-white sm:min-h-80">
            <span className="font-serif text-center text-2xl leading-snug">
              {t("services.damageTitle")}
            </span>
            <BrokenGlassIcon className="h-24 w-32 text-white" />
          </span>
          <span className="flex items-center justify-between bg-white px-6 py-4 font-semibold text-[#00895e]">
            {t("services.damageCta")}
            <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
          </span>
        </Link>

        {/* Right-hand quick service list */}
        <div className="flex flex-col divide-y rounded-lg bg-white shadow-sm">
          <a href="tel:0800161616" className="group flex items-center justify-between px-6 py-5">
            <span>
              <span className="block font-semibold">{t("services.emergency")}</span>
              <span className="text-sm text-muted-foreground">00800 16 16 16 16</span>
            </span>
            <Phone className="h-5 w-5 text-muted-foreground transition-transform group-hover:scale-110" />
          </a>
          {serviceLinks.map((s) => (
            <Link key={s.label} href={s.href} className="group flex items-center justify-between px-6 py-5">
              <span className="text-sm">{s.label}</span>
              <ArrowUpRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          ))}
          <Link href="/insurance/home-property" className="group mt-auto flex items-center justify-between px-6 py-5">
            <span>
              <span className="block font-semibold">{t("services.all")}</span>
              <span className="text-sm text-muted-foreground">{t("services.allSub")}</span>
            </span>
            <ArrowRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>

      <PremiumCalculatorModal open={calcOpen} onOpenChange={setCalcOpen} />
    </section>
  );
}

// ─── Calculator modal ───────────────────────────────────────────────────────

function PremiumCalculatorModal({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const { t } = useI18n();
  const [segment, setSegment] = useState<"private" | "business">("private");

  const list =
    segment === "private"
      ? categories.filter((c) => c.slug !== "business-enterprise")
      : categories.filter((c) => c.slug === "business-enterprise");

  const firstProduct = (slug: string) => products.find((p) => p.categorySlug === slug);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl rounded-2xl p-0 sm:max-w-4xl" showCloseButton={false}>
        <DialogClose
          className="absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white shadow-sm transition-colors hover:bg-neutral-50"
          aria-label={t("modal.close")}
        >
          <X className="h-5 w-5" />
        </DialogClose>

        <div className="px-8 pt-14 pb-8 text-center sm:px-14 sm:pt-16">
          <DialogTitle className="font-serif text-3xl leading-snug text-brand sm:text-[2.6rem] sm:leading-tight">
            {t("modal.title")}
          </DialogTitle>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-neutral-700 sm:text-base">
            {t("modal.subtitle")}
          </p>

          {/* Segment toggle */}
          <div className="mt-8 inline-flex overflow-hidden rounded-full bg-neutral-100 p-1">
            <button
              type="button"
              onClick={() => setSegment("private")}
              className={`whitespace-pre-line rounded-full px-6 py-2.5 text-sm font-semibold leading-tight transition-all ${
                segment === "private" ? "bg-brand text-white shadow" : "text-neutral-500 hover:text-foreground"
              }`}
            >
              {t("modal.private")}
            </button>
            <button
              type="button"
              onClick={() => setSegment("business")}
              className={`rounded-full px-6 py-2.5 text-sm font-semibold transition-all ${
                segment === "business" ? "bg-brand text-white shadow" : "text-neutral-500 hover:text-foreground"
              }`}
            >
              {t("modal.business")}
            </button>
          </div>

          {/* Category tiles */}
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {list.map((c) => {
              const Icon = productIcons[c.slug] ?? Building2;
              const p = firstProduct(c.slug);
              return (
                <Link
                  key={c.slug}
                  href={p ? `/insurance/${c.slug}/${p.slug}` : `/insurance/${c.slug}`}
                  onClick={() => onOpenChange(false)}
                  className="group flex flex-col items-center justify-center gap-3 rounded-lg bg-neutral-50 p-6 transition-colors hover:bg-neutral-100"
                >
                  <Icon className="h-10 w-10 text-brand" />
                  <span className="text-sm font-medium text-foreground group-hover:text-brand">{c.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
