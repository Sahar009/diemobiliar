"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, User, ChevronDown, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n, LOCALES } from "@/lib/i18n";

function MobiliarLogo({ compact }: { compact: boolean }) {
  const { t } = useI18n();
  return (
    <Link href="/" className="flex shrink-0 items-start" aria-label="Die Mobiliar Demo — home">
      <span
        className={`flex items-end overflow-hidden bg-brand px-4 text-white transition-all duration-300 ease-in-out ${
          compact ? "h-10 pb-1 sm:px-3" : "h-14 pb-2.5 sm:h-16 sm:px-5"
        }`}
      >
        {compact ? (
          <span className="whitespace-nowrap text-sm font-bold leading-none tracking-tight">
            {t("brand.years")}
          </span>
        ) : (
          <span className="whitespace-nowrap text-xl font-bold italic leading-none tracking-tight sm:text-2xl">
            die <span className="not-italic">Mobiliar</span>
          </span>
        )}
      </span>
      <span className="mt-2.5 ml-2 hidden rounded-full border border-neutral-300 px-1.5 py-0.5 text-[10px] font-semibold uppercase leading-none text-neutral-500 sm:inline-block">
        Demo
      </span>
    </Link>
  );
}

function LanguageSwitcher() {
  const { locale, setLocale } = useI18n();
  return (
    <div className="flex items-center gap-0.5 text-xs font-medium" role="group" aria-label="Language">
      {LOCALES.map((l, i) => (
        <span key={l.code} className="flex items-center">
          {i > 0 && <span className="mx-0.5 h-3 w-px bg-neutral-300" aria-hidden />}
          <button
            type="button"
            onClick={() => setLocale(l.code)}
            className={`px-1 py-0.5 transition-colors ${
              locale === l.code ? "font-bold text-brand" : "text-neutral-500 hover:text-foreground"
            }`}
            aria-current={locale === l.code ? "true" : undefined}
          >
            {l.label}
          </button>
        </span>
      ))}
    </div>
  );
}

export function SiteHeader() {
  const { t } = useI18n();
  const [compact, setCompact] = useState(false);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Top row: logo + audience links + login */}
        <div className="flex items-start justify-between gap-4">
          <MobiliarLogo compact={compact} />

          <div className="flex flex-col items-end gap-2 py-3">
            <nav className="flex items-center gap-5 text-sm" aria-label="Audience">
              <Link href="/" className="font-bold text-foreground hover:text-brand">
                {t("nav.privatpersonen")}
              </Link>
              <Link href="/insurance/business-enterprise" className="text-muted-foreground hover:text-brand">
                {t("nav.unternehmen")}
              </Link>
              <Link href="/contact" className="text-muted-foreground hover:text-brand">
                {t("nav.ueberUns")}
              </Link>
              <span className="h-4 w-px bg-neutral-300" aria-hidden />
              <Link href="/dashboard" aria-label={t("nav.login")} className="text-foreground hover:text-brand">
                <User className="h-5 w-5" />
              </Link>
              <LanguageSwitcher />
            </nav>

            <nav className="flex items-center gap-6" aria-label="Utility">
              <Link
                href="/insurance-finder"
                aria-label={t("nav.search")}
                className="text-brand hover:text-brand/80"
              >
                <Search className="h-5 w-5" />
              </Link>
              <Link href="/contact" className="font-medium text-brand hover:underline">
                {t("nav.servicesKontakt")}
              </Link>
              <Link
                href="/#categories"
                className="flex items-center gap-1 font-medium text-brand hover:underline"
              >
                {t("nav.angebot")}
                <ChevronDown className="h-4 w-4" />
              </Link>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu">
                <Menu className="h-5 w-5" />
              </Button>
            </nav>
          </div>
        </div>
      </div>
    </header>
  );
}
