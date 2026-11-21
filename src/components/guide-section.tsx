"use client";

import Image from "next/image";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { useI18n, type TranslationKey } from "@/lib/i18n";

type GuideItem = {
  icon: string;
  titleKey: TranslationKey;
  descKey: TranslationKey;
  href: string;
};

const items: GuideItem[] = [
  {
    icon: "/basic_family_house_outside.svg",
    titleKey: "guide.home.title",
    descKey: "guide.home.desc",
    href: "/insurance/home-property",
  },
  {
    icon: "/basic_people_greeting_cheerful.svg",
    titleKey: "guide.move.title",
    descKey: "guide.move.desc",
    href: "/insurance/home-property",
  },
  {
    icon: "/basic_people_consultation_discussion.svg",
    titleKey: "guide.prevention.title",
    descKey: "guide.prevention.desc",
    href: "/insurance/health-wellbeing",
  },
  {
    icon: "/other_people_overview.svg",
    titleKey: "guide.young.title",
    descKey: "guide.young.desc",
    href: "/insurance/personal-liability",
  },
];

export function GuideSection() {
  const { t } = useI18n();
  return (
    <section className="min-h-[110vh] bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2 lg:gap-16 lg:py-24">
        {/* Left illustration */}
        <div className="flex items-start justify-center lg:justify-start">
          <Image
            src="/basic_people_workshop.svg"
            alt=""
            width={560}
            height={380}
            className="h-auto w-full max-w-xl"
            aria-hidden
          />
        </div>

        {/* Right content */}
        <div>
          <h2 className="font-serif text-3xl leading-snug tracking-tight text-[#007a8a] sm:text-4xl">
            {t("guide.title")}
          </h2>
          <p className="mt-4 max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {t("guide.subtitle")}
          </p>

          <div className="mt-8 divide-y border-t">
            {items.map((item) => (
              <Link
                key={item.titleKey}
                href={item.href}
                className="group flex items-start gap-5 py-6 transition-colors hover:bg-neutral-50/60"
              >
                <Image
                  src={item.icon}
                  alt=""
                  width={72}
                  height={72}
                  className="h-16 w-16 shrink-0 object-contain"
                  aria-hidden
                />
                <span className="flex-1 pt-0.5">
                  <span className="block font-serif text-lg text-[#007a8a]">
                    {t(item.titleKey)}
                  </span>
                  <span className="mt-1 block max-w-md text-sm leading-relaxed text-muted-foreground">
                    {t(item.descKey)}
                  </span>
                </span>
                <ChevronRight className="mt-3 h-5 w-5 shrink-0 text-neutral-400 transition-transform group-hover:translate-x-1 group-hover:text-[#007a8a]" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
