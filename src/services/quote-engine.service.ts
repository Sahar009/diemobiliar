import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api";
import type { BillingFrequency } from "@prisma/client";

// ───────────────────────────── Pricing rules shape ─────────────────────────────

export type PricingRules = {
  basePremium: number;
  // e.g. { "200": 1.15, "500": 1.0, "1000": 0.9 }
  deductibleFactors?: Record<string, number>;
  addOns?: { code: string; name: string; price: number }[];
  // Property-value factor bands, evaluated in order. `max: null` = catch-all.
  valueFactors?: { max: number | null; factor: number }[];
  discounts?: { code: string; percent: number; reason: string }[];
  planFactors?: Record<string, number>; // coverage plan code → premium factor
  monthlySurcharge?: number; // % added for monthly billing (e.g. 3)
};

export const quoteInputSchema = z.object({
  categorySlug: z.string().min(1),
  productSlug: z.string().min(1),
  planCode: z.string().optional(),
  deductible: z.coerce.number().nonnegative().optional(),
  addOnCodes: z.array(z.string()).default([]),
  insuredValue: z.coerce.number().positive().optional(),
  riskAttributes: z.record(z.string(), z.unknown()).optional(),
  billingFrequency: z.enum(["ANNUAL", "SEMI_ANNUAL", "QUARTERLY", "MONTHLY"]).default("ANNUAL"),
  discountCodes: z.array(z.string()).default([]),
});

export type QuoteInput = z.infer<typeof quoteInputSchema>;

type BreakdownLine = { label: string; amount: number; kind: "base" | "adjustment" | "addon" | "discount" | "tax" };

const round2 = (n: number) => Math.round(n * 100) / 100;

const frequencyFactors: Record<BillingFrequency, number> = {
  ANNUAL: 1,
  SEMI_ANNUAL: 0.52,
  QUARTERLY: 0.27,
  MONTHLY: 1 / 12,
};

const QUOTE_TTL_DAYS = 30;

async function loadProductWithPricing(categorySlug: string, productSlug: string) {
  const product = await prisma.product.findFirst({
    where: {
      slug: productSlug,
      status: "PUBLISHED",
      category: { slug: categorySlug, isActive: true },
    },
    include: {
      category: true,
      plans: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
      pricingVersions: {
        where: { status: "ACTIVE" },
        orderBy: { version: "desc" },
        take: 1,
      },
    },
  });
  if (!product) throw new ApiError(404, "PRODUCT_NOT_FOUND", "Product not found or not available");
  const pricing = product.pricingVersions[0];
  if (!pricing) throw new ApiError(409, "NO_ACTIVE_PRICING", "No active pricing for this product");
  return { product, pricing };
}

// ───────────────────────────── Calculate ─────────────────────────────

export type QuoteResult = {
  currency: string;
  productId: string;
  productSlug: string;
  planId: string | null;
  pricingVersionId: string;
  basePremium: number;
  adjustments: { label: string; factor: number; amount: number }[];
  discounts: { code: string; percent: number; amount: number; reason: string }[];
  addOns: { code: string; name: string; amount: number }[];
  taxes: number;
  annualPremium: number;
  monthlyPremium: number;
  breakdown: BreakdownLine[];
  billingFrequency: BillingFrequency;
  expiresAt: string;
};

export async function calculateQuote(rawInput: unknown): Promise<QuoteResult> {
  const input = quoteInputSchema.parse(rawInput);
  const { product, pricing } = await loadProductWithPricing(input.categorySlug, input.productSlug);
  const rules = pricing.rules as unknown as PricingRules;

  const breakdown: BreakdownLine[] = [];
  const base = round2(rules.basePremium);
  breakdown.push({ label: `Base premium — ${product.name}`, amount: base, kind: "base" });

  // Coverage plan factor
  let planId: string | null = null;
  const adjustments: QuoteResult["adjustments"] = [];
  if (input.planCode) {
    const plan = product.plans.find((p) => p.code === input.planCode);
    if (!plan) throw new ApiError(400, "INVALID_PLAN", "Unknown coverage plan");
    planId = plan.id;
    const factor = rules.planFactors?.[plan.code] ?? 1;
    if (factor !== 1) {
      const diff = round2(base * (factor - 1));
      adjustments.push({ label: `Plan — ${plan.name}`, factor, amount: diff });
      breakdown.push({ label: `Plan: ${plan.name}`, amount: diff, kind: "adjustment" });
    }
  } else {
    const def = product.plans.find((p) => p.isDefault) ?? product.plans[0];
    planId = def?.id ?? null;
  }

  let adjusted = base;

  // Insured-value factor bands
  if (input.insuredValue != null && rules.valueFactors?.length) {
    const band = rules.valueFactors.find((b) => b.max === null || input.insuredValue! <= b.max);
    const factor = band?.factor ?? 1;
    if (factor !== 1) {
      const diff = round2(adjusted * (factor - 1));
      adjustments.push({ label: "Insured value factor", factor, amount: diff });
      breakdown.push({ label: "Insured value", amount: diff, kind: "adjustment" });
    }
    adjusted = round2(adjusted * factor);
  }

  // Deductible factor
  if (input.deductible != null && rules.deductibleFactors) {
    const factor = rules.deductibleFactors[String(input.deductible)];
    if (factor == null) throw new ApiError(400, "INVALID_DEDUCTIBLE", "Deductible option not available");
    const diff = round2(adjusted * (factor - 1));
    if (diff !== 0) {
      adjustments.push({ label: `Deductible CHF ${input.deductible}`, factor, amount: diff });
      breakdown.push({ label: `Deductible CHF ${input.deductible}`, amount: diff, kind: "adjustment" });
    }
    adjusted = round2(adjusted + diff);
  }

  // Add-ons
  const addOns: QuoteResult["addOns"] = [];
  for (const code of input.addOnCodes) {
    const rule = rules.addOns?.find((a) => a.code === code);
    if (!rule) throw new ApiError(400, "INVALID_ADDON", `Add-on not available: ${code}`);
    const amount = round2(rule.price);
    addOns.push({ code, name: rule.name, amount });
    breakdown.push({ label: `Add-on: ${rule.name}`, amount, kind: "addon" });
  }
  const addOnTotal = round2(addOns.reduce((s, a) => s + a.amount, 0));

  // Discounts
  const discounts: QuoteResult["discounts"] = [];
  let discountTotal = 0;
  for (const code of input.discountCodes) {
    const rule = rules.discounts?.find((d) => d.code === code);
    if (!rule) throw new ApiError(400, "INVALID_DISCOUNT", `Discount not available: ${code}`);
    const amount = round2(-((adjusted + addOnTotal) * (rule.percent / 100)));
    discounts.push({ code, percent: rule.percent, amount, reason: rule.reason });
    breakdown.push({ label: `Discount: ${rule.reason}`, amount, kind: "discount" });
    discountTotal += amount;
  }
  discountTotal = round2(discountTotal);

  const taxes = 0; // No stamp/VAT calculated.
  const annual = Math.max(0, round2(adjusted + addOnTotal + discountTotal + taxes));

  // Billing frequency — monthly shown with optional surcharge.
  const surcharge = input.billingFrequency === "MONTHLY" ? (rules.monthlySurcharge ?? 0) : 0;
  const monthly = round2((annual * (1 + surcharge / 100)) / 12);

  return {
    currency: pricing.currency,
    productId: product.id,
    productSlug: product.slug,
    planId,
    pricingVersionId: pricing.id,
    basePremium: base,
    adjustments,
    discounts,
    addOns,
    taxes,
    annualPremium: annual,
    monthlyPremium: monthly,
    breakdown,
    billingFrequency: input.billingFrequency,
    expiresAt: new Date(Date.now() + QUOTE_TTL_DAYS * 24 * 3600 * 1000).toISOString(),
  };
}

// ───────────────────────────── Persist ─────────────────────────────

function quoteReference() {
  return `Q-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

export async function saveQuote(userId: string, rawInput: unknown) {
  const input = quoteInputSchema.parse(rawInput);
  const result = await calculateQuote(input);

  const quote = await prisma.quote.create({
    data: {
      reference: quoteReference(),
      userId,
      productId: result.productId,
      planId: result.planId,
      pricingVersionId: result.pricingVersionId,
      currency: result.currency,
      basePremium: result.basePremium,
      adjustments: result.adjustments,
      discounts: result.discounts,
      addOns: result.addOns,
      taxes: result.taxes,
      annualPremium: result.annualPremium,
      monthlyPremium: result.monthlyPremium,
      breakdown: result.breakdown,
      riskAttributes: {
        ...(input.riskAttributes ?? {}),
        insuredValue: input.insuredValue,
        deductible: input.deductible,
      },
      billingFrequency: input.billingFrequency,
      expiresAt: new Date(result.expiresAt),
      status: "ACTIVE",
    },
    include: { product: { include: { category: true } }, plan: true },
  });
  return quote;
}

export async function listUserQuotes(userId: string) {
  const quotes = await prisma.quote.findMany({
    where: { userId, status: { in: ["ACTIVE", "EXPIRED"] } },
    include: { product: { include: { category: true } }, plan: true },
    orderBy: { createdAt: "desc" },
  });
  // Lazily mark expired quotes.
  const now = new Date();
  const expired = quotes.filter((q) => q.status === "ACTIVE" && q.expiresAt < now);
  if (expired.length) {
    await prisma.quote.updateMany({
      where: { id: { in: expired.map((q) => q.id) } },
      data: { status: "EXPIRED" },
    });
    for (const q of quotes) if (expired.some((e) => e.id === q.id)) q.status = "EXPIRED";
  }
  return quotes;
}

export async function getUserQuote(userId: string, quoteId: string) {
  const quote = await prisma.quote.findFirst({
    where: { id: quoteId, userId },
    include: { product: { include: { category: true } }, plan: true, pricingVersion: true },
  });
  if (!quote) throw new ApiError(404, "NOT_FOUND", "Quote not found");
  return quote;
}

export async function deleteUserQuote(userId: string, quoteId: string) {
  const quote = await prisma.quote.findFirst({ where: { id: quoteId, userId } });
  if (!quote) throw new ApiError(404, "NOT_FOUND", "Quote not found");
  if (quote.status === "CONVERTED") {
    throw new ApiError(409, "QUOTE_CONVERTED", "A converted quote cannot be deleted");
  }
  await prisma.quote.delete({ where: { id: quote.id } });
}
