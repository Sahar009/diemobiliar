import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, BadgeCheck, XCircle, Phone } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { DemoBanner } from "@/components/homepage-sections";
import { QuoteCalculator } from "@/components/quote-calculator";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { categories, getProduct, getCategoryProducts, products } from "@/lib/demo-data";

export function generateStaticParams() {
  return products.map((p) => ({ category: p.categorySlug, product: p.slug }));
}

export async function generateMetadata({ params }: PageProps<"/insurance/[category]/[product]">): Promise<Metadata> {
  const { category, product } = await params;
  const p = getProduct(category, product);
  if (!p) return { title: "Product not found" };
  return { title: `${p.name} — Die Mobiliar Demo`, description: p.summary };
}

export default async function ProductPage({ params }: PageProps<"/insurance/[category]/[product]">) {
  const { category: categorySlug, product: productSlug } = await params;
  const product = getProduct(categorySlug, productSlug);
  const category = categories.find((c) => c.slug === categorySlug);
  if (!product || !category) notFound();

  const related = getCategoryProducts(categorySlug).filter((p) => p.slug !== product.slug).slice(0, 3);

  return (
    <>
      <DemoBanner />
      <SiteHeader />
      <main className="flex-1">
        {/* Breadcrumb */}
        <div className="border-b bg-muted/30">
          <nav aria-label="Breadcrumb" className="mx-auto flex max-w-7xl items-center gap-1 px-4 py-3 text-sm text-muted-foreground sm:px-6">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link href={`/insurance/${category.slug}`} className="hover:text-foreground">{category.name}</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-foreground">{product.name}</span>
          </nav>
        </div>

        {/* Hero */}
        <section className="bg-gradient-to-br from-neutral-950 to-[#3d0a12] text-white">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
            <Badge className="mb-4 bg-white/10 text-white hover:bg-white/10">{category.name}</Badge>
            <h1 className="max-w-3xl text-4xl font-bold tracking-tight sm:text-5xl">{product.name}</h1>
            <p className="mt-4 max-w-2xl text-lg text-neutral-300">{product.summary}</p>
            <p className="mt-6 text-sm text-neutral-400">
              From <span className="font-semibold text-white">CHF {product.fromPremium}/year</span> — illustrative demo price
            </p>
          </div>
        </section>

        <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1fr_380px]">
          <div className="space-y-10">
            {/* Benefits */}
            <section>
              <h2 className="text-2xl font-bold">Benefits</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {product.benefits.map((b) => (
                  <li key={b} className="flex items-start gap-2 rounded-md border p-3 text-sm">
                    <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" /> {b}
                  </li>
                ))}
              </ul>
            </section>

            {/* Coverages */}
            <section>
              <h2 className="text-2xl font-bold">Coverages</h2>
              <div className="mt-4 divide-y rounded-lg border">
                {product.coverages.map((c) => (
                  <div key={c.name} className="p-4">
                    <p className="font-medium">{c.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{c.detail}</p>
                  </div>
                ))}
              </div>
            </section>

            {/* Extras / Add-ons */}
            {product.addOns.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold">Extras</h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {product.addOns.map((a) => (
                    <div key={a.name} className="flex items-center justify-between rounded-lg border p-4">
                      <span className="text-sm font-medium">{a.name}</span>
                      <span className="text-sm text-muted-foreground">+CHF {a.price}/yr</span>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Exclusions */}
            {product.exclusions.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold">Exclusions</h2>
                <ul className="mt-4 space-y-2">
                  {product.exclusions.map((e) => (
                    <li key={e} className="flex items-start gap-2 text-sm text-muted-foreground">
                      <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-destructive" /> {e}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* FAQs */}
            {product.faqs.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold">Frequently asked questions</h2>
                <div className="mt-4 divide-y rounded-lg border">
                  {product.faqs.map((f) => (
                    <details key={f.q} className="group p-4">
                      <summary className="cursor-pointer list-none font-medium marker:hidden">
                        {f.q}
                        <span className="float-right text-brand group-open:rotate-45">+</span>
                      </summary>
                      <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}

            {/* Related */}
            {related.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold">Related products</h2>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  {related.map((r) => (
                    <Link key={r.slug} href={`/insurance/${r.categorySlug}/${r.slug}`}>
                      <Card className="h-full transition-shadow hover:shadow-md">
                        <CardHeader className="p-4">
                          <CardTitle className="text-sm">{r.name}</CardTitle>
                          <p className="text-xs text-muted-foreground">from CHF {r.fromPremium}/yr</p>
                        </CardHeader>
                      </Card>
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>

          {/* Sidebar */}
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <QuoteCalculator product={product} />
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Talk to an advisor</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">Questions about this product? Our demo advisors reply in realtime.</p>
                <Link href="/contact" className={buttonVariants({ variant: "outline", className: "w-full" })}>
                  Contact us
                </Link>
                <a href="tel:+41000000000" className={buttonVariants({ variant: "ghost", className: "w-full" })}>
                  <Phone className="mr-1 h-4 w-4" /> +41 00 000 00 00
                </a>
              </CardContent>
            </Card>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
