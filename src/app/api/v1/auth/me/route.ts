import { connection } from "next/server";
import { z } from "zod";
import { ok, fail, ApiError } from "@/lib/api";
import { getCurrentUser, serializeUser } from "@/services/auth.service";
import { notifyUser } from "@/services/notification.service";
import { prisma } from "@/lib/prisma";

export async function GET() {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) return ok(null, "Not authenticated");
    return ok(serializeUser(user));
  } catch (error) {
    return fail(error);
  }
}

const updateSchema = z.object({
  firstName: z.string().trim().min(1).max(60).optional(),
  lastName: z.string().trim().min(1).max(60).optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
  addressLine1: z.string().trim().max(120).nullable().optional(),
  addressLine2: z.string().trim().max(120).nullable().optional(),
  postalCode: z.string().trim().max(16).nullable().optional(),
  city: z.string().trim().max(80).nullable().optional(),
  canton: z.string().trim().max(40).nullable().optional(),
  country: z.string().trim().max(40).optional(),
  language: z.enum(["de", "fr", "it", "en"]).optional(),
  avatarUrl: z.string().max(500).nullable().optional(),
}).strict();

export async function PATCH(request: Request) {
  await connection();
  try {
    const user = await getCurrentUser();
    if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Authentication required");
    const body = updateSchema.parse(await request.json());
    const updated = await prisma.user.update({
      where: { id: user.id },
      data: {
        ...body,
        dateOfBirth:
          body.dateOfBirth === undefined ? undefined
          : body.dateOfBirth === null ? null
          : new Date(`${body.dateOfBirth}T00:00:00.000Z`),
      },
      include: { roles: { include: { role: { include: { permissions: { include: { permission: true } } } } } } },
    });
    const keys = Object.keys(body);
    const photoOnly = keys.every((k) => k === "avatarUrl");
    await notifyUser(
      user.id, "SYSTEM",
      photoOnly ? "Profile photo updated" : "Profile updated",
      photoOnly ? "Your profile photo was updated." : "Your personal details were updated.",
      "/dashboard/profile"
    );
    return ok(serializeUser(updated), "Profile updated");
  } catch (error) {
    return fail(error);
  }
}
