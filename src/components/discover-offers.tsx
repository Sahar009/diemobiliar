"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n, type TranslationKey } from "@/lib/i18n";
import { products } from "@/lib/catalog-data";

type Slide = {
  image: string;
  labelKey: TranslationKey;
  categorySlug: string;
};

const slides: Slide[] = [
  { image: "/slide1.png", labelKey: "offers.slide1", categorySlug: "home-property" },
  { image: "/slide2.png", labelKey: "offers.slide2", categorySlug: "personal-liability" },
  { image: "/slide3.png", labelKey: "offers.slide3", categorySlug: "motor-mobility" },
  { image: "/slide4.png", labelKey: "offers.slide4", categorySlug: "health-wellbeing" },
  { image: "/slide5.png", labelKey: "offers.slide5", categorySlug: "travel" },
  { image: "/slide6.png", labelKey: "offers.slide6", categorySlug: "business-enterprise" },
];

// Render 3 copies so the track can loop seamlessly: 123456123456123456
const copies = [...slides, ...slides, ...slides];

export function DiscoverOffers() {
  const { t } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);

  const cardWidth = () => {
    const card = trackRef.current?.querySelector<HTMLElement>("[data-slide]");
    return card ? card.offsetWidth + 16 : 336;
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    // Start on the first slide of the middle copy.
    track.scrollLeft = cardWidth() * slides.length;

    const wrap = () => {
      const w = cardWidth();
      const idx = Math.round(track.scrollLeft / w);
      if (idx < slides.length) {
        track.style.scrollBehavior = "auto";
        track.scrollLeft += slides.length * w;
        track.style.scrollBehavior = "";
      } else if (idx >= slides.length * 2) {
        track.style.scrollBehavior = "auto";
        track.scrollLeft -= slides.length * w;
        track.style.scrollBehavior = "";
      }
    };

    let timer: ReturnType<typeof setTimeout>;
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(wrap, 150);
    };

    track.addEventListener("scroll", onScroll, { passive: true });
    track.addEventListener("scrollend", wrap);
    return () => {
      clearTimeout(timer);
      track.removeEventListener("scroll", onScroll);
      track.removeEventListener("scrollend", wrap);
    };
  }, []);

  const scrollByCard = (dir: 1 | -1) => {
    trackRef.current?.scrollBy({ left: dir * cardWidth(), behavior: "smooth" });
  };

  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6" aria-label={t("offers.title")}>
      <div className="flex items-end justify-between">
        <h2 className="font-sans text-3xl tracking-tight text-foreground sm:text-4xl">
          {t("offers.title")}
        </h2>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label={t("offers.prev")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50 text-foreground transition-colors hover:bg-neutral-100"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label={t("offers.next")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-neutral-50 text-foreground transition-colors hover:bg-neutral-100"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {copies.map((s, i) => {
          const product = products.find((p) => p.categorySlug === s.categorySlug);
          const href = product
            ? `/insurance/${s.categorySlug}/${product.slug}`
            : `/insurance/${s.categorySlug}`;
          return (
            <Link
              key={`${s.image}-${i}`}
              href={href}
              data-slide
              className="group w-[280px] shrink-0 snap-start overflow-hidden rounded-lg bg-white shadow-sm transition-shadow hover:shadow-lg sm:w-[320px]"
            >
              <div className="relative aspect-[3/4] w-full overflow-hidden">
                <Image
                  src={s.image}
                  alt={t(s.labelKey)}
                  fill
                  sizes="320px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex items-center justify-between bg-white px-5 py-4">
                <span className="font-sans text-lg text-foreground">{t(s.labelKey)}</span>
                <ArrowRight className="h-5 w-5 text-foreground transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
