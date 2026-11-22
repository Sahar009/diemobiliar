import { z } from "zod";
import { connection } from "next/server";
import { ok, fail, ApiError } from "@/lib/api";
import { requireStaff } from "@/services/auth.service";
import { notifyUser } from "@/services/notification.service";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  id: z.string().min(1),
  status: z.enum(["SUBMITTED", "IN_REVIEW", "INFORMATION_REQUESTED", "APPROVED", "REJECTED", "ISSUED", "CANCELLED"]),
});

const TITLES: Record<string, string> = {
  SUBMITTED: "Application received",
  IN_REVIEW: "Application in review",
  INFORMATION_REQUESTED: "Information requested",
  APPROVED: "Application approved",
  REJECTED: "Application rejected",
  ISSUED: "Policy issued",
  CANCELLED: "Application cancelled",
};

// POST /api/v1/admin/applications — staff moves an application to a new status.
export async function POST(request: Request) {
  await connection();
  try {
    const staff = await requireStaff();
    const { id, status } = schema.parse(await request.json());

    const app = await prisma.application.findUnique({ where: { id } });
    if (!app) throw new ApiError(404, "NOT_FOUND", "Application not found");

    const updated = await prisma.application.update({
      where: { id },
      data: {
        status,
        reviewerId: staff.id,
        reviewedAt: ["IN_REVIEW", "INFORMATION_REQUESTED", "APPROVED", "REJECTED"].includes(status) ? new Date() : app.reviewedAt,
        decidedAt: ["APPROVED", "REJECTED", "ISSUED"].includes(status) ? new Date() : app.decidedAt,
      },
    });

    if (app.status !== status) {
      await notifyUser(
        app.userId, "APPLICATION", TITLES[status] ?? "Application updated",
        `Application ${app.reference}: status changed to ${status.replaceAll("_", " ").toLowerCase()}.`,
        "/dashboard/applications"
      );
    }
    return ok({ id: updated.id, status: updated.status }, "Status updated");
  } catch (error) {
    return fail(error);
  }
}
