import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { DemoBanner } from "@/components/homepage-sections";
import { InsuranceFinder } from "@/components/insurance-finder";

export const metadata: Metadata = {
  title: "Insurance finder — Die Mobiliar Demo",
  description: "Answer a few questions and get an illustrative insurance recommendation.",
};

export default function InsuranceFinderPage() {
  return (
    <>
      <DemoBanner />
      <SiteHeader />
      <main className="flex-1 bg-muted/30 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold tracking-tight">Find the right insurance</h1>
            <p className="mt-2 text-muted-foreground">Five quick questions — no personal data required for this demo.</p>
          </div>
          <InsuranceFinder />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
