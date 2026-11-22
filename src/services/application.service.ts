import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";
import { ApiError } from "@/lib/api";
const appInclude = {
  product: { include: { category: true } },
  quote: true,
  events: { orderBy: { createdAt: "desc" as const } },
} as const;

function applicationReference() {
  return `A-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`;
}

// Create a draft application from a saved quote (owner only, quote must be usable).
export async function createApplicationFromQuote(userId: string, quoteId: string) {
  const quote = await prisma.quote.findFirst({
    where: { id: quoteId, userId },
    include: { applications: true },
  });
  if (!quote) throw new ApiError(404, "NOT_FOUND", "Quote not found");
  if (quote.status !== "ACTIVE" || quote.expiresAt < new Date()) {
    throw new ApiError(409, "QUOTE_EXPIRED", "Quote is expired or no longer usable");
  }
  if (quote.applications.length > 0) {
    throw new ApiError(409, "ALREADY_APPLIED", "This quote already has an application");
  }

  const application = await prisma.$transaction(async (tx) => {
    const app = await tx.application.create({
      data: {
        reference: applicationReference(),
        userId,
        quoteId: quote.id,
        productId: quote.productId,
        status: "DRAFT",
        data: {
          quoteReference: quote.reference,
          annualPremium: quote.annualPremium,
          monthlyPremium: quote.monthlyPremium,
          billingFrequency: quote.billingFrequency,
          riskAttributes: quote.riskAttributes,
        },
      },
    });
    await tx.quote.update({ where: { id: quote.id }, data: { status: "CONVERTED" } });
    await tx.applicationEvent.create({
      data: { applicationId: app.id, actorId: userId, action: "CREATED", toStatus: "DRAFT" },
    });
    return app;
  });

  return prisma.application.findUniqueOrThrow({ where: { id: application.id }, include: appInclude });
}

export const CLAIM_TYPES = ["BENEFICIARY_CLAIM", "ESTATE_CLAIM"] as const;
export type ClaimApplicationType = (typeof CLAIM_TYPES)[number];

// Create a draft claim application (beneficiary or estate) — no quote/product required.
export async function createClaimApplication(userId: string, type: string) {
  if (!CLAIM_TYPES.includes(type as ClaimApplicationType)) {
    throw new ApiError(400, "VALIDATION_ERROR", "Unknown application type");
  }
  const application = await prisma.$transaction(async (tx) => {
    const app = await tx.application.create({
      data: {
        reference: applicationReference(),
        userId,
        status: "DRAFT",
        data: { type },
      },
    });
    await tx.applicationEvent.create({
      data: { applicationId: app.id, actorId: userId, action: "CREATED", toStatus: "DRAFT" },
    });
    return app;
  });
  return prisma.application.findUniqueOrThrow({ where: { id: application.id }, include: appInclude });
}

export async function listUserApplications(userId: string) {
  return prisma.application.findMany({
    where: { userId },
    include: appInclude,
    orderBy: { createdAt: "desc" },
  });
}

export async function getUserApplication(userId: string, applicationId: string) {
  const app = await prisma.application.findFirst({
    where: { id: applicationId, userId },
    include: appInclude,
  });
  if (!app) throw new ApiError(404, "NOT_FOUND", "Application not found");
  return app;
}

// Merge applicant/coverage data into a draft application (owner only).
export async function updateApplicationData(
  userId: string,
  applicationId: string,
  patch: Record<string, unknown>
) {
  const app = await getUserApplication(userId, applicationId);
  if (app.status !== "DRAFT") {
    throw new ApiError(409, "INVALID_STATUS", "Submitted applications cannot be edited");
  }
  const merged = {
    ...((app.data ?? {}) as Record<string, unknown>),
    ...patch,
  } as Prisma.InputJsonValue;
  const updated = await prisma.application.update({
    where: { id: app.id },
    data: { data: merged },
  });
  await prisma.applicationEvent.create({
    data: { applicationId: app.id, actorId: userId, action: "DATA_UPDATED" },
  });
  return updated;
}

// DRAFT → SUBMITTED (owner only).
export async function submitApplication(userId: string, applicationId: string) {
  const app = await getUserApplication(userId, applicationId);
  if (app.status !== "DRAFT") {
    throw new ApiError(409, "INVALID_STATUS", "Only draft applications can be submitted");
  }
  const updated = await prisma.$transaction(async (tx) => {
    const next = await tx.application.update({
      where: { id: app.id },
      data: { status: "SUBMITTED", submittedAt: new Date() },
    });
    await tx.applicationEvent.create({
      data: {
        applicationId: app.id,
        actorId: userId,
        action: "SUBMITTED",
        fromStatus: "DRAFT",
        toStatus: "SUBMITTED",
      },
    });
    return next;
  });
  return updated;
}

// DRAFT/SUBMITTED → CANCELLED (owner only).
export async function cancelApplication(userId: string, applicationId: string) {
  const app = await getUserApplication(userId, applicationId);
  if (app.status !== "DRAFT" && app.status !== "SUBMITTED") {
    throw new ApiError(409, "INVALID_STATUS", "This application can no longer be cancelled");
  }
  return prisma.$transaction(async (tx) => {
    const next = await tx.application.update({
      where: { id: app.id },
      data: { status: "CANCELLED" },
    });
    await tx.applicationEvent.create({
      data: {
        applicationId: app.id,
        actorId: userId,
        action: "CANCELLED",
        fromStatus: app.status,
        toStatus: "CANCELLED",
      },
    });
    return next;
  });
}
