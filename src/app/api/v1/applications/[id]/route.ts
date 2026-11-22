import { z } from "zod";
import { connection } from "next/server";
import { ok, fail, ApiError } from "@/lib/api";
import { getCurrentUser } from "@/services/auth.service";
import { getUserApplication, cancelApplication, updateApplicationData } from "@/services/application.service";
import { notifyUser } from "@/services/notification.service";

const patchSchema = z.record(z.string(), z.unknown());

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Authentication required");
  return user;
}

// GET /api/v1/applications/[id] — application detail (owner only).
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  try {
    const user = await requireUser();
    const { id } = await params;
    return ok(await getUserApplication(user.id, id));
  } catch (error) {
    return fail(error);
  }
}

// PATCH /api/v1/applications/[id] — merge applicant data into a draft.
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  try {
    const user = await requireUser();
    const { id } = await params;
    const patch = patchSchema.parse(await request.json());
    const application = await updateApplicationData(user.id, id, patch);
    return ok(application, "Application updated");
  } catch (error) {
    return fail(error);
  }
}

// DELETE /api/v1/applications/[id] — cancel a draft/submitted application.
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  try {
    const user = await requireUser();
    const { id } = await params;
    const application = await cancelApplication(user.id, id);
    await notifyUser(user.id, "APPLICATION", "Application cancelled", `Application ${application.reference} was cancelled.`, "/dashboard/applications");
    return ok(application, "Application cancelled");
  } catch (error) {
    return fail(error);
  }
}
