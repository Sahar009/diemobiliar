import { z } from "zod";
import { connection } from "next/server";
import { ok, fail, ApiError } from "@/lib/api";
import { getCurrentUser } from "@/services/auth.service";
import { createApplicationFromQuote, createClaimApplication, listUserApplications } from "@/services/application.service";
import { notifyUser } from "@/services/notification.service";

const createSchema = z
  .object({
    quoteId: z.string().min(1).optional(),
    type: z.enum(["BENEFICIARY_CLAIM", "ESTATE_CLAIM"]).optional(),
  })
  .refine((v) => v.quoteId || v.type, { message: "quoteId or type is required" });

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Sign in to manage applications");
  return user;
}

// GET /api/v1/applications — current user's applications.
export async function GET() {
  await connection();
  try {
    const user = await requireUser();
    return ok(await listUserApplications(user.id));
  } catch (error) {
    return fail(error);
  }
}

// POST /api/v1/applications — create a draft application (from a quote or a claim type).
export async function POST(request: Request) {
  await connection();
  try {
    const user = await requireUser();
    const { quoteId, type } = createSchema.parse(await request.json());
    const application = quoteId
      ? await createApplicationFromQuote(user.id, quoteId)
      : await createClaimApplication(user.id, type!);
    await notifyUser(user.id, "APPLICATION", "Application started", `Draft application ${application.reference} was created. Upload the required documents to submit it.`, "/dashboard/applications");
    return ok(application, "Application draft created", 201);
  } catch (error) {
    return fail(error);
  }
}
