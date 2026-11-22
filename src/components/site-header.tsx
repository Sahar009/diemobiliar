"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, User, ChevronDown, Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useI18n, LOCALES } from "@/lib/i18n";

function MobiliarLogo({ compact }: { compact: boolean }) {
  const { t } = useI18n();
  return (
    <Link href="/" className="flex shrink-0 items-start" aria-label="Die Mobiliar — home">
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
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setCompact(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const audienceLinks = (
    <>
      <Link href="/" onClick={() => setMenuOpen(false)} className="font-bold text-foreground hover:text-brand">
        {t("nav.privatpersonen")}
      </Link>
      <Link href="/insurance/business-enterprise" onClick={() => setMenuOpen(false)} className="text-muted-foreground hover:text-brand">
        {t("nav.unternehmen")}
      </Link>
      <Link href="/contact" onClick={() => setMenuOpen(false)} className="text-muted-foreground hover:text-brand">
        {t("nav.ueberUns")}
      </Link>
    </>
  );

  const utilityLinks = (
    <>
      <Link href="/contact" onClick={() => setMenuOpen(false)} className="font-medium text-brand hover:underline">
        {t("nav.servicesKontakt")}
      </Link>
      <Link
        href="/#categories"
        onClick={() => setMenuOpen(false)}
        className="flex items-center gap-1 font-medium text-brand hover:underline"
      >
        {t("nav.angebot")}
        <ChevronDown className="h-4 w-4" />
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b border-neutral-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Top row: logo + audience links + login */}
        <div className="flex items-start justify-between gap-4">
          <MobiliarLogo compact={compact} />

          <div className="flex items-center gap-3 py-3 lg:items-end lg:flex-col lg:gap-2">
            <nav className="hidden items-center gap-5 text-sm lg:flex" aria-label="Audience">
              {audienceLinks}
              <span className="h-4 w-px bg-neutral-300" aria-hidden />
              <Link href="/dashboard" aria-label={t("nav.login")} className="text-foreground hover:text-brand">
                <User className="h-5 w-5" />
              </Link>
              <LanguageSwitcher />
            </nav>

            <nav className="hidden items-center gap-6 lg:flex" aria-label="Utility">
              <Link
                href="/insurance-finder"
                aria-label={t("nav.search")}
                className="text-brand hover:text-brand/80"
              >
                <Search className="h-5 w-5" />
              </Link>
              {utilityLinks}
            </nav>

            <div className="flex items-center gap-1 lg:hidden">
              <Link href="/insurance-finder" aria-label={t("nav.search")} className="p-2 text-brand hover:text-brand/80">
                <Search className="h-5 w-5" />
              </Link>
              <Link href="/dashboard" aria-label={t("nav.login")} className="p-2 text-foreground hover:text-brand">
                <User className="h-5 w-5" />
              </Link>
              <Button
                variant="ghost"
                size="icon"
                aria-label={menuOpen ? "Close menu" : "Menu"}
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((o) => !o)}
              >
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      {menuOpen && (
        <div className="border-t border-neutral-200 bg-white lg:hidden">
          <nav className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-5 text-base sm:px-6" aria-label="Mobile">
            {audienceLinks}
            <hr className="border-neutral-200" />
            {utilityLinks}
            <hr className="border-neutral-200" />
            <LanguageSwitcher />
          </nav>
        </div>
      )}
    </header>
  );
}
