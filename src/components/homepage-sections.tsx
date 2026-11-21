"use client";

import Link from "next/link";
import Image from "next/image";
import {
  ShieldCheck, Umbrella, HeartPulse, Car, Plane, Briefcase, Home, ArrowRight,
  BadgeCheck, Clock, Headset, FileCheck, Calculator, MessageSquare, Newspaper,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { categories, products, faqs, articles } from "@/lib/demo-data";
import { useI18n } from "@/lib/i18n";

const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
  Home, Shield: Umbrella, Car, Plane, HeartPulse, Briefcase,
};

export function DemoBanner() {
  const { t } = useI18n();
  return (
    <div className="bg-brand px-4 py-2 text-center text-xs font-medium text-brand-foreground sm:text-sm">
      {t("banner.demo")}
    </div>
  );
}

export function Hero() {
  const { t } = useI18n();
  return (
    <section className="bg-white">
      <div className="mx-auto max-w-7xl px-4 pt-2 sm:px-6">
        <div className="relative">
          {/* Hero image */}
          <div className="relative aspect-[16/7] w-full overflow-hidden rounded-xl">
            <Image
              src="/mobiliar_suissepartout_auswahl_chur_crestasee_dsc01613.png"
              alt="Two people on a bench overlooking Crestasee lake surrounded by autumn forest"
              fill
              priority
              sizes="(max-width: 1280px) 100vw, 1280px"
              className="object-cover"
            />
          </div>

          {/* Red overlay card, overlapping the bottom of the image on the right */}
          <div className="relative -mt-16 ml-auto mr-4 w-full max-w-xl sm:-mt-24 sm:mr-10">
            <Link
              href="/insurance-finder"
              className="group block rounded-lg bg-brand p-7 text-white shadow-lg transition-colors hover:bg-brand/95 sm:p-9"
            >
              <p className="text-sm font-medium text-white/90">{t("hero.eyebrow")}</p>
              <div className="mt-3 flex items-end justify-between gap-4">
                <h1 className="font-serif text-3xl leading-tight tracking-tight sm:text-4xl lg:text-[2.75rem] lg:leading-[1.15]">
                  {t("hero.title")}
                </h1>
                <span className="mb-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white text-brand transition-transform group-hover:translate-x-1">
                  <ArrowRight className="h-5 w-5" />
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function CategoryGrid() {
  return (
    <section id="categories" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-16 sm:px-6">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Insurance categories</h2>
          <p className="mt-2 text-muted-foreground">Six areas of cover for private customers and SMEs.</p>
        </div>
      </div>
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((c) => {
          const Icon = categoryIcons[c.icon] ?? ShieldCheck;
          const count = products.filter((p) => p.categorySlug === c.slug).length;
          return (
            <Link key={c.slug} href={`/insurance/${c.slug}`} className="group">
              <Card className="h-full transition-shadow group-hover:shadow-md">
                <CardHeader>
                  <span className="mb-2 flex h-11 w-11 items-center justify-center rounded-lg bg-brand/10 text-brand">
                    <Icon className="h-6 w-6" />
                  </span>
                  <CardTitle className="text-lg">{c.name}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{c.description}</p>
                  <p className="mt-3 text-xs font-medium text-brand">{count} products →</p>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export function FeaturedProducts() {
  const featured = products.filter((p) => p.popular).slice(0, 3);
  return (
    <section className="bg-muted/40 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight">Popular products</h2>
        <p className="mt-2 text-muted-foreground">Most chosen in this demo — prices are illustrative.</p>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {featured.map((p) => (
            <Card key={p.slug} className="flex flex-col">
              <CardHeader>
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="text-lg">{p.name}</CardTitle>
                  {p.popular && <Badge className="bg-brand text-brand-foreground">Popular</Badge>}
                </div>
                <p className="text-sm text-muted-foreground">{p.summary}</p>
              </CardHeader>
              <CardContent className="mt-auto">
                <p className="text-2xl font-bold">
                  CHF {p.fromPremium}
                  <span className="text-sm font-normal text-muted-foreground">/year from</span>
                </p>
                <ul className="mt-4 space-y-1.5 text-sm">
                  {p.benefits.slice(0, 3).map((b) => (
                    <li key={b} className="flex items-start gap-2">
                      <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> {b}
                    </li>
                  ))}
                </ul>
                <Link
                  href={`/insurance/${p.categorySlug}/${p.slug}`}
                  className={buttonVariants({ variant: "outline", className: "mt-5 w-full" })}
                >
                  Details & calculator
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

const reasons = [
  { icon: BadgeCheck, title: "Transparent demo pricing", text: "Every premium is calculated server-side from visible rules — no black boxes." },
  { icon: Clock, title: "Fast digital workflow", text: "Quote, apply, pay and claim — the full journey in minutes." },
  { icon: Headset, title: "Human support built in", text: "Realtime messaging, tickets and staff assignment demonstrate real operations." },
  { icon: FileCheck, title: "Complete document trail", text: "Policies, invoices, receipts and certificates with audit history." },
];

export function WhyChooseUs() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <h2 className="text-3xl font-bold tracking-tight">Why this platform</h2>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {reasons.map((r) => (
          <div key={r.title} className="rounded-lg border p-5">
            <r.icon className="h-7 w-7 text-brand" />
            <h3 className="mt-3 font-semibold">{r.title}</h3>
            <p className="mt-1 text-sm text-muted-foreground">{r.text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ClaimsCta() {
  return (
    <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6">
      <div className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-brand p-8 text-brand-foreground sm:flex-row sm:items-center sm:p-10">
        <div>
          <h2 className="text-2xl font-bold sm:text-3xl">Need to file a claim?</h2>
          <p className="mt-2 max-w-xl text-brand-foreground/80">
            Log in to the customer portal to submit a claim, upload evidence and track its status in realtime.
          </p>
        </div>
        <Link href="/dashboard" className={buttonVariants({ size: "lg", variant: "secondary" })}>
          Open customer portal
        </Link>
      </div>
    </section>
  );
}

const services = [
  { icon: Calculator, title: "Instant quote calculator", text: "Server-side pricing with deductibles, add-ons and discounts." },
  { icon: FileCheck, title: "Digital applications", text: "Draft, submit and track applications with document uploads." },
  { icon: MessageSquare, title: "Realtime support", text: "Chat with staff, tickets and notifications — all persisted." },
  { icon: Umbrella, title: "Policy management", text: "Renewals, changes and cancellations with full version history." },
];

export function Services() {
  return (
    <section id="services" className="scroll-mt-24 bg-muted/40 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight">Services & customer service</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {services.map((s) => (
            <div key={s.title} className="rounded-lg bg-white p-5 shadow-sm">
              <s.icon className="h-7 w-7 text-brand" />
              <h3 className="mt-3 font-semibold">{s.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{s.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function ArticlesSection() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">From the magazine</h2>
          <p className="mt-2 text-muted-foreground">Practical guides to Swiss insurance.</p>
        </div>
        <Newspaper className="hidden h-8 w-8 text-muted-foreground sm:block" />
      </div>
      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {articles.map((a) => (
          <Card key={a.slug} className="flex flex-col">
            <CardHeader>
              <CardTitle className="text-base leading-snug">{a.title}</CardTitle>
            </CardHeader>
            <CardContent className="mt-auto">
              <p className="text-sm text-muted-foreground">{a.excerpt}</p>
              <p className="mt-3 text-xs text-muted-foreground">{a.readMinutes} min read</p>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
}

export function FaqSection() {
  return (
    <section id="faq" className="scroll-mt-24 bg-muted/40 py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight">Frequently asked questions</h2>
        <div className="mt-8 divide-y rounded-lg border bg-white">
          {faqs.map((f) => (
            <details key={f.q} className="group p-5">
              <summary className="cursor-pointer list-none font-medium marker:hidden">
                {f.q}
                <span className="float-right text-brand transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
