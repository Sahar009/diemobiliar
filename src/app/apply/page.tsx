import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import { ArrowRight, FileText, Landmark, ShieldCheck } from "lucide-react";
import { getCurrentUser } from "@/services/auth.service";
import { getUserApplication } from "@/services/application.service";
import { listUserQuotes } from "@/services/quote-engine.service";
import { prisma } from "@/lib/prisma";
import { APP_TYPE_LABELS, applicationTypeOf } from "@/lib/application-types";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { ApplyWizard } from "@/components/apply-wizard";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata = { title: "Start an application" };
export const instant = false;

export default async function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ quote?: string; type?: string; app?: string }>;
}) {
  await connection();
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { quote, type, app: appId } = await searchParams;

  // Resume an existing draft — restore saved form data, step and documents.
  if (appId) {
    let draft;
    try {
      draft = await getUserApplication(user.id, appId);
    } catch {
      notFound();
    }
    if (draft.status !== "DRAFT") redirect(`/dashboard/applications/${draft.id}`);

    const data = (draft.data ?? {}) as Record<string, unknown>;
    const form = (data.form ?? {}) as Record<string, unknown>;
    const resumeType = applicationTypeOf(draft.data);
    const resumeDocs = await prisma.document.findMany({
      where: { entityType: "APPLICATION", entityId: draft.id },
      orderBy: { createdAt: "asc" },
    });

    return (
      <>
        <SiteHeader />
        <main className="flex-1 bg-muted/30">
          <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
            <h1 className="text-3xl font-bold tracking-tight">
              {resumeType === "BENEFICIARY_CLAIM"
                ? "Beneficiary claim"
                : resumeType === "ESTATE_CLAIM"
                  ? "Estate / inheritance claim"
                  : "Apply for insurance"}
            </h1>
            <p className="mt-1 text-muted-foreground">
              Continue your draft {draft.reference} — everything you saved is still here.
            </p>
            <div className="mt-8">
              <ApplyWizard
                appType={resumeType}
                resume={{
                  id: draft.id,
                  step: typeof data.lastStep === "number" ? data.lastStep : 0,
                  form: Object.fromEntries(Object.entries(form).map(([k, v]) => [k, String(v)])),
                  docs: resumeDocs.map((d) => ({
                    id: d.id,
                    fileName: d.fileName,
                    kind: d.kind ?? "other",
                    url: d.storagePath,
                    status: d.status as "IN_REVIEW" | "VERIFIED" | "NOT_VERIFIED",
                  })),
                }}
              />
            </div>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  const claimType = type === "beneficiary" ? "BENEFICIARY_CLAIM" : type === "estate" ? "ESTATE_CLAIM" : null;
  const appType = claimType ?? "INSURANCE";

  if (!quote && !claimType) {
    const quotes = (await listUserQuotes(user.id)).filter((q) => q.status === "ACTIVE");
    return (
      <>
        <SiteHeader />
        <main className="flex-1 bg-muted/30">
          <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
            <h1 className="text-3xl font-bold tracking-tight">Start a new application</h1>
            <p className="mt-1 text-muted-foreground">Choose the type that fits your situation — each one guides you step by step.</p>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {/* Insurance */}
              <div className="flex flex-col rounded-2xl border bg-white p-6 shadow-sm">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <ShieldCheck className="h-6 w-6" />
                </span>
                <h2 className="mt-4 font-bold">Insurance application</h2>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">
                  Cover for home, vehicle, liability and more — starts from a saved quote.
                </p>
                <div className="mt-4 space-y-2">
                  {quotes.length === 0 ? (
                    <>
                      <p className="text-xs text-muted-foreground">No saved quotes yet.</p>
                      <Link href="/insurance-finder" className={cn(buttonVariants({ size: "sm" }), "bg-brand hover:bg-brand/90")}>
                        Get a quote first <ArrowRight className="ml-1 h-3.5 w-3.5" />
                      </Link>
                    </>
                  ) : (
                    quotes.slice(0, 3).map((q) => (
                      <Link
                        key={q.id}
                        href={`/apply?quote=${q.id}`}
                        className="flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition-colors hover:border-brand hover:bg-brand/5"
                      >
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{q.product.name}</span>
                          <span className="block text-xs text-muted-foreground">
                            CHF {Number(q.annualPremium).toFixed(2)}/yr
                          </span>
                        </span>
                        <ArrowRight className="h-4 w-4 shrink-0 text-brand" />
                      </Link>
                    ))
                  )}
                </div>
              </div>

              {/* Beneficiary claim */}
              <Link href="/apply?type=beneficiary" className="group flex flex-col rounded-2xl border bg-white p-6 shadow-sm transition-all hover:border-brand hover:shadow-md">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <FileText className="h-6 w-6" />
                </span>
                <h2 className="mt-4 font-bold">Beneficiary claim</h2>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">
                  Claim a life insurance benefit as the named beneficiary — policy details, claimant info and required documents.
                </p>
                <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-brand">
                  Start claim <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>

              {/* Estate claim */}
              <Link href="/apply?type=estate" className="group flex flex-col rounded-2xl border bg-white p-6 shadow-sm transition-all hover:border-brand hover:shadow-md">
                <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand/10 text-brand">
                  <Landmark className="h-6 w-6" />
                </span>
                <h2 className="mt-4 font-bold">Estate / inheritance claim</h2>
                <p className="mt-1 flex-1 text-sm text-muted-foreground">
                  Claim or administer estate assets — deceased & executor details, heirs, assets and supporting documents.
                </p>
                <span className="mt-4 flex items-center gap-1 text-sm font-semibold text-brand">
                  Start claim <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </Link>
            </div>
          </div>
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="flex-1 bg-muted/30">
        <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
          <h1 className="text-3xl font-bold tracking-tight">
            {claimType === "BENEFICIARY_CLAIM" ? "Beneficiary claim" : claimType === "ESTATE_CLAIM" ? "Estate / inheritance claim" : "Apply for insurance"}
          </h1>
          <p className="mt-1 text-muted-foreground">Complete the steps below — your progress is saved as you go.</p>
          <div className="mt-8">
            <ApplyWizard quoteId={quote} appType={appType} />
          </div>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
