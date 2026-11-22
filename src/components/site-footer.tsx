"use client";

import Link from "next/link";
import {
  ArrowRight, Wine,
} from "lucide-react";

import { useI18n, LOCALES, type TranslationKey } from "@/lib/i18n";

type FooterLink = { key: TranslationKey; href: string };

const columns: { titleKey: TranslationKey; links: FooterLink[] }[] = [
  {
    titleKey: "footer.services",
    links: [
      { key: "footer.claim", href: "/dashboard" },
      { key: "footer.address", href: "/contact" },
      { key: "footer.advisor", href: "/insurance-finder" },
      { key: "footer.tickets", href: "/insurance-finder" },
    ],
  },
  {
    titleKey: "footer.about",
    links: [
      { key: "footer.jobs", href: "/contact" },
      { key: "footer.media", href: "/contact" },
      { key: "footer.sponsoring", href: "/contact" },
      { key: "footer.sustainability", href: "/contact" },
      { key: "footer.report", href: "/contact" },
    ],
  },
  {
    titleKey: "footer.help",
    links: [
      { key: "footer.location", href: "/contact" },
      { key: "footer.contact", href: "/contact" },
      { key: "footer.portal", href: "/dashboard" },
      { key: "footer.partner", href: "/dashboard" },
    ],
  },
];

const legalKeys: { key: TranslationKey; href: string }[] = [
  { key: "footer.privacy", href: "/contact" },
  { key: "footer.imprint", href: "/contact" },
  { key: "footer.legal", href: "/contact" },
  { key: "footer.vdp", href: "/contact" },
  { key: "footer.cookies", href: "/contact" },
];

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden>
      <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1.2" fill="currentColor" stroke="none" />
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="M10 9.5v5l4.5-2.5Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M13.5 21v-7h2.4l.4-3h-2.8V9.1c0-.9.3-1.5 1.6-1.5h1.3V4.9c-.6-.1-1.4-.2-2.1-.2-2.1 0-3.6 1.3-3.6 3.7V11H8.3v3h2.4v7Z" />
    </svg>
  );
}

function LinkedinIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <rect x="3" y="9" width="3.4" height="11" rx=".4" />
      <circle cx="4.7" cy="5.6" r="1.9" />
      <path d="M9.5 9h3.2v1.6h.05c.45-.86 1.56-1.77 3.22-1.77 3.44 0 4.08 2.26 4.08 5.2V20h-3.4v-5.3c0-1.27-.02-2.9-1.77-2.9-1.77 0-2.04 1.38-2.04 2.8V20H9.5Z" />
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
      <path d="M16.6 5.82A4.28 4.28 0 0 1 15.54 3h-3.09v12.4a2.59 2.59 0 0 1-2.59 2.5 2.6 2.6 0 0 1 0-5.19c.27 0 .53.04.78.12V9.5a5.76 5.76 0 0 0-.78-.05 5.66 5.66 0 0 0-5.66 5.66 5.66 5.66 0 0 0 5.66 5.66 5.66 5.66 0 0 0 5.65-5.66V9.02a7.36 7.36 0 0 0 4.3 1.38V7.3a4.28 4.28 0 0 1-3.21-1.48Z" />
    </svg>
  );
}

export function SiteFooter() {
  const { t, locale, setLocale } = useI18n();

  return (
    <footer className="bg-brand text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        {/* Link columns */}
        <div className="grid gap-10 sm:grid-cols-3 sm:gap-8">
          {columns.map((col) => (
            <nav key={col.titleKey} aria-label={t(col.titleKey)}>
              <h3 className="font-sans text-lg">{t(col.titleKey)}</h3>
              <ul className="mt-2 divide-y divide-white/15">
                {col.links.map((l) => (
                  <li key={l.key}>
                    <Link
                      href={l.href}
                      className="group flex items-center justify-between py-3 text-sm text-white/90 transition-colors hover:text-white"
                    >
                      {t(l.key)}
                      <ArrowRight className="h-4 w-4 opacity-70 transition-transform group-hover:translate-x-1" />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* Badge */}
        <div className="mt-12 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-lg border border-white/40 px-4 py-3 text-sm font-semibold">
            <Wine className="h-4 w-4" />
            {t("footer.badge")}
            <ArrowRight className="h-4 w-4" />
          </span>
        </div>

        {/* Social icons */}
        <div className="mt-10 flex justify-center gap-5" aria-label="Social media">
          <Link href="#" aria-label="Instagram" className="opacity-90 transition-opacity hover:opacity-100">
            <InstagramIcon className="h-5 w-5" />
          </Link>
          <Link href="#" aria-label="YouTube" className="opacity-90 transition-opacity hover:opacity-100">
            <YoutubeIcon className="h-5 w-5" />
          </Link>
          <Link href="#" aria-label="Facebook" className="opacity-90 transition-opacity hover:opacity-100">
            <FacebookIcon className="h-5 w-5" />
          </Link>
          <Link href="#" aria-label="TikTok" className="opacity-90 transition-opacity hover:opacity-100">
            <TikTokIcon className="h-5 w-5" />
          </Link>
          <Link href="#" aria-label="LinkedIn" className="opacity-90 transition-opacity hover:opacity-100">
            <LinkedinIcon className="h-5 w-5" />
          </Link>
        </div>

        {/* Legal row */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-white/90">
          <span>{t("footer.copyright")}</span>
          {legalKeys.map((l) => (
            <Link key={l.key} href={l.href} className="transition-colors hover:text-white">
              {t(l.key)}
            </Link>
          ))}
        </div>

        {/* Language switcher */}
        <div className="mt-4 flex justify-center gap-5 text-xs font-semibold" role="group" aria-label="Language">
          {LOCALES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLocale(l.code)}
              className={locale === l.code ? "text-white" : "text-white/60 transition-colors hover:text-white"}
              aria-pressed={locale === l.code}
            >
              {l.label}
            </button>
          ))}
        </div>

      </div>
    </footer>
  );
}
