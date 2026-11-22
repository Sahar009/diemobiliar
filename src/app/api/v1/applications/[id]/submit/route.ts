import { connection } from "next/server";
import { ok, fail, ApiError } from "@/lib/api";
import { getCurrentUser } from "@/services/auth.service";
import { submitApplication } from "@/services/application.service";
import { notifyUser } from "@/services/notification.service";

// POST /api/v1/applications/[id]/submit — DRAFT → SUBMITTED.
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Authentication required");
    const { id } = await params;
    const application = await submitApplication(user.id, id);
    await notifyUser(user.id, "APPLICATION", "Application submitted", `Application ${application.reference} was submitted and is now in review. We'll notify you about updates.`, "/dashboard/applications");
    return ok(application, "Application submitted");
  } catch (error) {
    return fail(error);
  }
}
