"use client";

import Link from "next/link";
import { Home, Compass, ShieldOff } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function NotFound() {
  const { t } = useI18n();

  return (
    <main className="relative flex min-h-[85vh] items-center justify-center overflow-hidden bg-white px-4">
      <style>{`
        @keyframes nf-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-18px); }
        }
        @keyframes nf-wobble {
          0%, 100% { transform: rotate(-6deg); }
          50% { transform: rotate(6deg); }
        }
        @keyframes nf-pop {
          0% { transform: scale(0) rotate(-20deg); opacity: 0; }
          70% { transform: scale(1.15) rotate(4deg); opacity: 1; }
          100% { transform: scale(1) rotate(0deg); opacity: 1; }
        }
        @keyframes nf-drift {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(40px, -30px) scale(1.1); }
          66% { transform: translate(-30px, 20px) scale(0.95); }
        }
        @keyframes nf-fade-up {
          from { transform: translateY(24px); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        @media (prefers-reduced-motion: reduce) {
          .nf-anim, .nf-anim * { animation: none !important; }
        }
      `}</style>

      {/* drifting background blobs */}
      <div aria-hidden className="nf-anim pointer-events-none absolute -left-24 top-1/4 h-72 w-72 rounded-full bg-brand/10 blur-3xl" style={{ animation: "nf-drift 14s ease-in-out infinite" }} />
      <div aria-hidden className="nf-anim pointer-events-none absolute -right-24 bottom-1/4 h-80 w-80 rounded-full bg-brand/10 blur-3xl" style={{ animation: "nf-drift 18s ease-in-out infinite reverse" }} />
      <div aria-hidden className="nf-anim pointer-events-none absolute left-1/2 top-8 h-40 w-40 -translate-x-1/2 rounded-full bg-neutral-200/50 blur-2xl" style={{ animation: "nf-drift 22s ease-in-out infinite" }} />

      <div className="relative z-10 flex flex-col items-center text-center">
        {/* wobbling broken shield */}
        <div
          className="nf-anim mb-6 flex h-20 w-20 items-center justify-center rounded-2xl bg-brand text-white shadow-lg shadow-brand/30"
          style={{ animation: "nf-pop .7s cubic-bezier(.34,1.56,.64,1) .1s both, nf-wobble 3.5s ease-in-out .8s infinite" }}
        >
          <ShieldOff className="h-10 w-10" />
        </div>

        {/* giant staggered digits */}
        <div className="nf-anim flex select-none items-end font-black leading-none tracking-tighter text-brand" aria-hidden>
          {["4", "0", "4"].map((d, i) => (
            <span
              key={i}
              className="text-[7rem] sm:text-[10rem] md:text-[12rem]"
              style={{ animation: `nf-pop .7s cubic-bezier(.34,1.56,.64,1) ${0.15 + i * 0.15}s both, nf-float ${3.5 + i * 0.4}s ease-in-out ${1 + i * 0.2}s infinite` }}
            >
              {d}
            </span>
          ))}
        </div>

        <h1 className="nf-anim mt-4 text-2xl font-bold text-foreground sm:text-3xl" style={{ animation: "nf-fade-up .6s ease-out .55s both" }}>
          {t("notfound.joke")}
        </h1>
        <p className="nf-anim mt-2 max-w-md text-muted-foreground" style={{ animation: "nf-fade-up .6s ease-out .7s both" }}>
          {t("notfound.desc")}
        </p>

        <div className="nf-anim mt-8 flex flex-wrap items-center justify-center gap-3" style={{ animation: "nf-fade-up .6s ease-out .85s both" }}>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-md bg-brand px-6 py-3 font-medium text-white transition-transform hover:scale-105 hover:bg-brand/90"
          >
            <Home className="h-4 w-4" />
            {t("notfound.home")}
          </Link>
          <Link
            href="/insurance-finder"
            className="inline-flex items-center gap-2 rounded-md border border-neutral-300 px-6 py-3 font-medium text-foreground transition-colors hover:border-brand hover:text-brand"
          >
            <Compass className="h-4 w-4" />
            {t("notfound.finder")}
          </Link>
        </div>

        <p className="nf-anim mt-10 font-mono text-xs text-neutral-400" style={{ animation: "nf-fade-up .6s ease-out 1s both" }}>
          {t("notfound.title")} · ERR_NOT_COVERED_404
        </p>
      </div>
    </main>
  );
}
