"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import type { Product } from "@/lib/catalog-data";

type CalcResult = {
  annualPremium: number;
  monthlyPremium: number;
  currency: string;
};

const slugify = (s: string) =>
  s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

export function QuoteCalculator({ product }: { product: Product }) {
  const router = useRouter();
  const [deductible, setDeductible] = useState(
    product.deductibles[1]?.amount ?? product.deductibles[0]?.amount ?? 0
  );
  const [addons, setAddons] = useState<Set<string>>(new Set());
  const [result, setResult] = useState<CalcResult | null>(null);
  const [calculating, setCalculating] = useState(false);
  const [saving, setSaving] = useState(false);

  const payload = useMemo(
    () => ({
      categorySlug: product.categorySlug,
      productSlug: product.slug,
      deductible,
      addOnCodes: [...addons],
    }),
    [product.categorySlug, product.slug, deductible, addons]
  );

  // Server-side calculation — debounced on input change.
  useEffect(() => {
    const timer = setTimeout(async () => {
      setCalculating(true);
      try {
        const res = await fetch("/api/v1/quotes/calculate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const json = await res.json();
        if (res.ok && json.success) setResult(json.data);
      } finally {
        setCalculating(false);
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [payload]);

  const toggleAddon = (name: string) => {
    setAddons((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name); else next.add(name);
      return next;
    });
  };

  async function saveQuote() {
    setSaving(true);
    try {
      const res = await fetch("/api/v1/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.status === 401) {
        toast.error("Sign in to save a quote");
        router.push("/login");
        return;
      }
      if (!res.ok || !json.success) {
        toast.error(json.message ?? "Could not save quote");
        return;
      }
      toast.success(`Quote ${json.data.reference} saved`);
      router.push("/dashboard/quotes");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Premium calculator</CardTitle>
        <p className="text-xs text-muted-foreground">Illustrative pricing.</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {product.deductibles.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-medium">Deductible</p>
            <div className="flex flex-wrap gap-2">
              {product.deductibles.map((d) => (
                <Button
                  key={d.amount}
                  type="button"
                  variant={deductible === d.amount ? "default" : "outline"}
                  size="sm"
                  onClick={() => setDeductible(d.amount)}
                >
                  CHF {d.amount.toLocaleString()} <span className="ml-1 text-xs opacity-70">{d.note}</span>
                </Button>
              ))}
            </div>
          </div>
        )}

        {product.addOns.length > 0 && (
          <div>
            <p className="mb-2 text-sm font-medium">Add-ons</p>
            <div className="space-y-2">
              {product.addOns.map((a) => (
                <label key={a.name} className="flex cursor-pointer items-center justify-between rounded-md border p-3 text-sm">
                  <span className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={addons.has(slugify(a.name))}
                      onChange={() => toggleAddon(slugify(a.name))}
                      className="h-4 w-4 accent-[var(--brand)]"
                    />
                    {a.name}
                  </span>
                  <span className="font-medium">+CHF {a.price}/yr</span>
                </label>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-lg bg-muted p-4">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-muted-foreground">Estimated annual premium</span>
            <span className="text-2xl font-bold">
              {calculating && !result ? "…" : `CHF ${(result?.annualPremium ?? product.fromPremium).toLocaleString()}`}
            </span>
          </div>
          <div className="mt-1 flex items-baseline justify-between text-sm">
            <span className="text-muted-foreground">or monthly</span>
            <span className="font-medium">CHF {(result?.monthlyPremium ?? Math.round(product.fromPremium / 12)).toLocaleString()}</span>
          </div>
          <Badge variant="outline" className="mt-3">Server-calculated price</Badge>
        </div>

        <Button
          className="w-full bg-brand hover:bg-brand/90"
          onClick={saveQuote}
          disabled={saving || calculating}
        >
          {saving ? "Saving…" : "Get this quote"}
        </Button>
      </CardContent>
    </Card>
  );
}
