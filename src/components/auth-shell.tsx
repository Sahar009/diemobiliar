"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { MessageSquare, Settings } from "lucide-react";
import { useI18n, LOCALES } from "@/lib/i18n";

function AnniversaryBadge() {
  return (
    <div className="flex h-14 w-16 flex-col items-center justify-center bg-brand text-white">
      <span className="text-lg font-bold leading-none">200</span>
      <span className="text-[10px] font-medium leading-tight">Jahre</span>
    </div>
  );
}

export function AuthShell({ children }: { children: ReactNode }) {
  const { t, locale, setLocale } = useI18n();

  return (
    <div className="flex min-h-[120vh] flex-col items-center bg-neutral-200/70 px-4 py-12">
      <div className="flex w-full max-w-xl flex-1 flex-col">
        {/* White card */}
        <div className="relative flex-1 bg-white px-6 pb-10 pt-0 shadow-[0_1px_6px_rgba(0,0,0,0.15)] sm:px-14">
          <div className="flex justify-center">
            <AnniversaryBadge />
          </div>
          <div className="mt-8">{children}</div>
        </div>

        {/* Red bottom bar */}
        <div className="flex items-center justify-between bg-brand px-6 py-3 text-[11px] text-white sm:px-10">
          <span>{t("footer.copyright")}</span>
          <div className="flex items-center gap-5">
            <Link href="/#faq" className="flex items-center gap-1.5 hover:underline">
              <MessageSquare className="h-3.5 w-3.5" />
              {t("auth.support")}
            </Link>
            <Settings className="h-3.5 w-3.5" aria-hidden />
            <div className="flex items-center gap-2.5 font-semibold" role="group" aria-label="Language">
              {LOCALES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLocale(l.code)}
                  className={locale === l.code ? "text-white" : "text-white/50 hover:text-white"}
                  aria-pressed={locale === l.code}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
