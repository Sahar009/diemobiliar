"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { Product } from "@/lib/demo-data";

// Illustrative demo pricing rules (mirrors PRD §8 home example).
const deductibleFactors: Record<number, number> = { 200: 1.15, 500: 1.0, 1000: 0.9 };

export function QuoteCalculator({ product }: { product: Product }) {
  const [deductible, setDeductible] = useState(product.deductibles[1]?.amount ?? product.deductibles[0]?.amount ?? 500);
  const [addons, setAddons] = useState<Set<string>>(new Set());

  const result = useMemo(() => {
    const base = product.fromPremium;
    const dedFactor = deductibleFactors[deductible] ?? 1;
    const addonTotal = product.addOns.filter((a) => addons.has(a.name)).reduce((s, a) => s + a.price, 0);
    const annual = Math.round(base * dedFactor + addonTotal);
    return { annual, monthly: Math.round(annual / 12) };
  }, [product, deductible, addons]);

  const toggleAddon = (name: string) => {
    setAddons((prev) => {
      const next = new Set(prev);
      if (next.has(name)) next.delete(name); else next.add(name);
      return next;
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg">Premium calculator</CardTitle>
        <p className="text-xs text-muted-foreground">Illustrative demo pricing — not a real offer.</p>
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
                      checked={addons.has(a.name)}
                      onChange={() => toggleAddon(a.name)}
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
            <span className="text-2xl font-bold">CHF {result.annual.toLocaleString()}</span>
          </div>
          <div className="mt-1 flex items-baseline justify-between text-sm">
            <span className="text-muted-foreground">or monthly</span>
            <span className="font-medium">CHF {result.monthly.toLocaleString()}</span>
          </div>
          <Badge variant="outline" className="mt-3">Demo price</Badge>
        </div>

        <Button className="w-full bg-brand hover:bg-brand/90">Get this quote</Button>
      </CardContent>
    </Card>
  );
}
