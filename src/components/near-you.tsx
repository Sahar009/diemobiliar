"use client";

import { useState } from "react";
import Image from "next/image";
import { Search } from "lucide-react";
import { useI18n } from "@/lib/i18n";

function CollageImage({ src, alt, className }: { src: string; alt: string; className?: string }) {
  return (
    <div className={`relative overflow-hidden rounded-lg ${className ?? ""}`}>
      <Image
        src={src}
        alt={alt}
        fill
        sizes="(max-width: 768px) 50vw, 22vw"
        className="object-cover transition-transform duration-500 hover:scale-105"
      />
    </div>
  );
}

export function NearYou() {
  const { t } = useI18n();
  const [query, setQuery] = useState("");

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <h2 className="text-center font-sans text-3xl tracking-tight text-brand sm:text-4xl">
        {t("near.title")}
      </h2>

      {/* Search pill */}
      <form
        className="mx-auto mt-8 max-w-2xl"
        onSubmit={(e) => e.preventDefault()}
        role="search"
      >
        <div className="flex items-center rounded-full border border-neutral-300 bg-white px-6 py-4 shadow-sm focus-within:border-brand">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t("near.placeholder")}
            className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <Search className="h-5 w-5 shrink-0 text-foreground" aria-hidden />
        </div>
      </form>

      {/* Collage — 4 staggered columns */}
      <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-5">
        {/* Column 1: tagline + image pushed lower */}
        <div className="flex flex-col gap-4 sm:gap-5">
          <p className="max-w-[220px] font-sans text-sm italic leading-snug text-brand sm:text-base">
            {t("near.tagline")}
          </p>
          <CollageImage
            src="/beratung-vor-ort-mobiliar-in-der-naehe.png"
            alt="Advisor meeting"
            className="mt-4 aspect-[3/3.4] sm:mt-8"
          />
        </div>

        {/* Column 2: two stacked, slightly raised */}
        <div className="flex flex-col justify-center gap-4 sm:gap-5">
          <CollageImage
            src="/ga-basel-city-lounge-3.png"
            alt="Agency exterior"
            className="aspect-[4/3]"
          />
          <CollageImage
            src="/ga-basel-city-lounge-4.png"
            alt="Lounge interior"
            className="aspect-[4/3]"
          />
        </div>

        {/* Column 3: tall center image spanning the full height */}
        <CollageImage
          src="/beratung-versicherung-fuer-junge.png"
          alt="Consultation"
          className="aspect-[3/4] sm:aspect-auto sm:h-full sm:min-h-[420px]"
        />

        {/* Column 4: two stacked, aligned like column 2 */}
        <div className="flex flex-col justify-center gap-4 sm:gap-5">
          <CollageImage
            src="/ga-basel-schadenabteilung-video.png"
            alt="Video consultation"
            className="aspect-[4/3]"
          />
          <CollageImage
            src="/ga-luzern-jobs.png"
            alt="Agency interior"
            className="aspect-[4/3]"
          />
        </div>
      </div>
    </section>
  );
}
