"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, ArrowRight, ClipboardCheck } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { categories, products } from "@/lib/catalog-data";

const persons = [
  { id: "private", label: "Private person", hint: "For myself / my household" },
  { id: "family", label: "Family", hint: "Cover for the whole household" },
  { id: "business", label: "Business / SME", hint: "Company or self-employed" },
];

const situations = [
  { id: "first", label: "First insurance", hint: "I have no cover yet" },
  { id: "switch", label: "Switching provider", hint: "I want to compare offers" },
  { id: "extend", label: "Extend existing cover", hint: "Add more protection" },
];

const cantons = ["ZH", "BE", "LU", "UR", "SZ", "OW", "NW", "GL", "ZG", "FR", "SO", "BS", "BL", "SH", "AR", "AI", "SG", "GR", "AG", "TG", "TI", "VD", "VS", "NE", "GE", "JU"];

const steps = ["Who are you insuring?", "What do you need?", "Where do you live?", "Your situation", "Recommendations"];

export function InsuranceFinder() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [person, setPerson] = useState<string | null>(null);
  const [category, setCategory] = useState<string | null>(null);
  const [canton, setCanton] = useState<string | null>(null);
  const [situation, setSituation] = useState<string | null>(null);
  const [applying, setApplying] = useState<string | null>(null);

  // Create a saved quote for the chosen recommendation, then go to the quotes list.
  async function apply(productSlug: string, categorySlug: string) {
    setApplying(productSlug);
    try {
      const res = await fetch("/api/v1/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categorySlug,
          productSlug,
          riskAttributes: { person, canton, situation, source: "insurance-finder" },
        }),
      });
      if (res.status === 401) {
        router.push("/login");
        return;
      }
      const json = await res.json();
      if (!res.ok || !json.success) {
        toast.error(json.message ?? "Could not create the quote");
        return;
      }
      toast.success("Quote saved — continue it into an application anytime");
      router.push("/dashboard/quotes");
    } finally {
      setApplying(null);
    }
  }

  const recommendations = useMemo(() => {
    if (!category) return [];
    const list = products.filter((p) => p.categorySlug === category);
    // Business users get liability first; private users get popular products first.
    const sorted = [...list].sort((a, b) => Number(b.popular ?? false) - Number(a.popular ?? false));
    return sorted.slice(0, 3);
  }, [category]);

  const canNext =
    (step === 0 && person) ||
    (step === 1 && category) ||
    (step === 2 && canton) ||
    (step === 3 && situation) ||
    step === 4;

  return (
    <div className="mx-auto w-full max-w-3xl">
      {/* Progress */}
      <ol className="mb-8 flex items-center gap-2" aria-label="Progress">
        {steps.map((label, i) => (
          <li key={label} className="flex flex-1 flex-col gap-1.5">
            <span className={cn("h-1.5 rounded-full", i <= step ? "bg-brand" : "bg-muted")} />
            <span className={cn("text-xs", i === step ? "font-medium text-foreground" : "text-muted-foreground")}>
              {i + 1}. {label}
            </span>
          </li>
        ))}
      </ol>

      <Card>
        <CardContent className="p-6 sm:p-8">
          {step === 0 && (
            <fieldset>
              <legend className="text-xl font-semibold">Who are you insuring?</legend>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {persons.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => setPerson(p.id)}
                    className={cn(
                      "rounded-lg border p-4 text-left transition-colors",
                      person === p.id ? "border-brand bg-brand/5 ring-1 ring-brand" : "border-border hover:border-brand/50"
                    )}
                  >
                    <span className="block font-medium">{p.label}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{p.hint}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {step === 1 && (
            <fieldset>
              <legend className="text-xl font-semibold">What kind of insurance do you need?</legend>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {categories.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => setCategory(c.slug)}
                    className={cn(
                      "rounded-lg border p-4 text-left transition-colors",
                      category === c.slug ? "border-brand bg-brand/5 ring-1 ring-brand" : "border-border hover:border-brand/50"
                    )}
                  >
                    <span className="block font-medium">{c.name}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{c.description}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {step === 2 && (
            <fieldset>
              <legend className="text-xl font-semibold">In which canton do you live?</legend>
              <div className="mt-6 grid grid-cols-4 gap-2 sm:grid-cols-7">
                {cantons.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCanton(c)}
                    className={cn(
                      "rounded-md border px-2 py-2 text-sm font-medium transition-colors",
                      canton === c ? "border-brand bg-brand text-brand-foreground" : "border-border hover:border-brand/50"
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {step === 3 && (
            <fieldset>
              <legend className="text-xl font-semibold">What is your situation?</legend>
              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {situations.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSituation(s.id)}
                    className={cn(
                      "rounded-lg border p-4 text-left transition-colors",
                      situation === s.id ? "border-brand bg-brand/5 ring-1 ring-brand" : "border-border hover:border-brand/50"
                    )}
                  >
                    <span className="block font-medium">{s.label}</span>
                    <span className="mt-1 block text-sm text-muted-foreground">{s.hint}</span>
                  </button>
                ))}
              </div>
            </fieldset>
          )}

          {step === 4 && (
            <div>
              <h2 className="text-xl font-semibold">Recommended for you</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Based on: {persons.find((p) => p.id === person)?.label} · {categories.find((c) => c.slug === category)?.name} · Canton {canton} ·{" "}
                {situations.find((s) => s.id === situation)?.label}.
              </p>
              <ul className="mt-6 space-y-3">
                {recommendations.map((p) => (
                  <li key={p.slug} className="flex items-center justify-between rounded-lg border p-4">
                    <div>
                      <p className="font-medium">{p.name}</p>
                      <p className="text-sm text-muted-foreground">from CHF {p.fromPremium}/year</p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href={`/insurance/${p.categorySlug}/${p.slug}`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        View <ArrowRight className="ml-1 h-3.5 w-3.5" />
                      </Link>
                      <Button
                        size="sm"
                        className="bg-brand hover:bg-brand/90"
                        disabled={applying !== null}
                        onClick={() => apply(p.slug, p.categorySlug)}
                      >
                        {applying === p.slug ? "Saving…" : "Apply"}
                      </Button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between">
            <Button
              variant="ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0}
            >
              <ArrowLeft className="mr-1 h-4 w-4" /> Back
            </Button>
            {step < steps.length - 1 ? (
              <Button
                className="bg-brand hover:bg-brand/90"
                onClick={() => setStep((s) => s + 1)}
                disabled={!canNext}
              >
                Continue <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            ) : (
              <Button
                className="bg-brand hover:bg-brand/90"
                disabled={!recommendations[0] || applying !== null}
                onClick={() => recommendations[0] && apply(recommendations[0].slug, recommendations[0].categorySlug)}
              >
                <ClipboardCheck className="mr-1 h-4 w-4" /> {applying ? "Saving…" : "Apply online"}
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
