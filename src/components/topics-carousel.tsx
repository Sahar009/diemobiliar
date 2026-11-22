"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useI18n, type TranslationKey } from "@/lib/i18n";

type Topic = {
  image: string;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  href: string;
};

const topics: Topic[] = [
  { image: "/sliderimg1.png", titleKey: "topics.1.title", descKey: "topics.1.desc", href: "/contact" },
  { image: "/sliderimg2.png", titleKey: "topics.2.title", descKey: "topics.2.desc", href: "/contact" },
  { image: "/sliderimg3.png", titleKey: "topics.3.title", descKey: "topics.3.desc", href: "/insurance-finder" },
  { image: "/sliderimg4.png", titleKey: "topics.4.title", descKey: "topics.4.desc", href: "/insurance/personal-liability" },
  { image: "/sliderimg5.png", titleKey: "topics.5.title", descKey: "topics.5.desc", href: "/contact" },
  { image: "/sliderimg6.png", titleKey: "topics.6.title", descKey: "topics.6.desc", href: "/dashboard" },
  { image: "/sliderimg7.png", titleKey: "topics.7.title", descKey: "topics.7.desc", href: "/contact" },
  { image: "/sliderimg8.png", titleKey: "topics.8.title", descKey: "topics.8.desc", href: "/contact" },
];

// 3 copies → seamless 12345678 12345678 12345678 loop
const copies = [...topics, ...topics, ...topics];

export function TopicsCarousel() {
  const { t } = useI18n();
  const trackRef = useRef<HTMLDivElement>(null);

  const cardWidth = () => {
    const card = trackRef.current?.querySelector<HTMLElement>("[data-slide]");
    return card ? card.offsetWidth + 16 : 640;
  };

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    track.scrollLeft = cardWidth() * topics.length;

    const wrap = () => {
      const w = cardWidth();
      const idx = Math.round(track.scrollLeft / w);
      if (idx < topics.length) {
        track.style.scrollBehavior = "auto";
        track.scrollLeft += topics.length * w;
        track.style.scrollBehavior = "";
      } else if (idx >= topics.length * 2) {
        track.style.scrollBehavior = "auto";
        track.scrollLeft -= topics.length * w;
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
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6" aria-label={t("topics.title")}>
      <div className="flex items-end justify-between">
        <h2 className="font-sans text-3xl tracking-tight text-foreground sm:text-4xl">
          {t("topics.title")}
        </h2>
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label={t("topics.prev")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-brand shadow-sm transition-colors hover:bg-neutral-50"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label={t("topics.next")}
            className="flex h-10 w-10 items-center justify-center rounded-full border border-neutral-200 bg-white text-brand shadow-sm transition-colors hover:bg-neutral-50"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </div>

      <div
        ref={trackRef}
        className="mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-2 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {copies.map((topic, i) => (
          <Link
            key={`${topic.image}-${i}`}
            href={topic.href}
            data-slide
            className="group w-full shrink-0 snap-start sm:w-[calc(50%-8px)]"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-lg">
              <Image
                src={topic.image}
                alt={t(topic.titleKey)}
                fill
                sizes="(max-width: 640px) 100vw, 560px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <h3 className="mt-4 font-sans text-lg text-brand sm:text-xl">
              {t(topic.titleKey)}
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
              {t(topic.descKey)}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
