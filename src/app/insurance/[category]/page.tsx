import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { DemoBanner } from "@/components/homepage-sections";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { categories, getCategoryProducts, products } from "@/lib/demo-data";

export function generateStaticParams() {
  return categories.map((c) => ({ category: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/insurance/[category]">): Promise<Metadata> {
  const { category } = await params;
  const c = categories.find((x) => x.slug === category);
  return { title: c ? `${c.name} — Die Mobiliar Demo` : "Insurance" };
}

export default async function CategoryPage({ params }: PageProps<"/insurance/[category]">) {
  const { category: slug } = await params;
  const category = categories.find((c) => c.slug === slug);
  if (!category) notFound();
  const list = getCategoryProducts(slug);

  return (
    <>
      <DemoBanner />
      <SiteHeader />
      <main className="flex-1">
        <div className="border-b bg-muted/30">
          <nav aria-label="Breadcrumb" className="mx-auto flex max-w-7xl items-center gap-1 px-4 py-3 text-sm text-muted-foreground sm:px-6">
            <Link href="/" className="hover:text-foreground">Home</Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-medium text-foreground">{category.name}</span>
          </nav>
        </div>

        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{category.name}</h1>
          <p className="mt-3 max-w-2xl text-muted-foreground">{category.description}</p>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {list.map((p) => (
              <Link key={p.slug} href={`/insurance/${p.categorySlug}/${p.slug}`} className="group">
                <Card className="h-full transition-shadow group-hover:shadow-md">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-lg">{p.name}</CardTitle>
                      {p.popular && <Badge className="bg-brand text-brand-foreground">Popular</Badge>}
                    </div>
                    <p className="text-sm text-muted-foreground">{p.summary}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-xl font-bold">
                      CHF {p.fromPremium}
                      <span className="text-sm font-normal text-muted-foreground">/year from</span>
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">{p.coverages.length} coverage areas · demo price</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
