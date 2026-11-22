import { z } from "zod";
import { connection } from "next/server";
import { RoleName } from "@prisma/client";
import { ok, fail, ApiError } from "@/lib/api";
import { getUserRoleNames, requireStaff } from "@/services/auth.service";
import { notifyUser } from "@/services/notification.service";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  userId: z.string().min(1),
  roles: z.array(z.nativeEnum(RoleName)).min(1, "Select at least one role"),
});

// POST /api/v1/admin/users — SUPER_ADMIN replaces a user's role set.
export async function POST(request: Request) {
  await connection();
  try {
    const staff = await requireStaff();
    if (!getUserRoleNames(staff).includes("SUPER_ADMIN")) {
      throw new ApiError(403, "FORBIDDEN", "Only super admins can update roles");
    }
    const { userId, roles } = schema.parse(await request.json());
    if (userId === staff.id) {
      throw new ApiError(400, "VALIDATION_ERROR", "You cannot change your own roles");
    }

    const target = await prisma.user.findUnique({
      where: { id: userId },
      include: { roles: { include: { role: true } } },
    });
    if (!target) throw new ApiError(404, "NOT_FOUND", "User not found");

    const roleRows = await prisma.role.findMany({ where: { name: { in: roles } } });
    if (roleRows.length !== roles.length) {
      throw new ApiError(400, "VALIDATION_ERROR", "One or more roles are unknown");
    }

    const before = target.roles.map((r) => r.role.name).sort().join(",");
    const after = [...roles].sort().join(",");
    await prisma.$transaction([
      prisma.userRole.deleteMany({ where: { userId } }),
      prisma.userRole.createMany({ data: roleRows.map((r) => ({ userId, roleId: r.id })) }),
    ]);

    if (before !== after) {
      await notifyUser(
        userId, "SYSTEM", "Account roles updated",
        `Your account roles were updated to ${roles.map((r) => r.replaceAll("_", " ").toLowerCase()).join(", ")}.`,
        "/dashboard"
      );
    }
    return ok({ userId, roles }, "Roles updated");
  } catch (error) {
    return fail(error);
  }
}
