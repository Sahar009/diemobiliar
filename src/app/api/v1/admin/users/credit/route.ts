import { z } from "zod";
import { connection } from "next/server";
import { ok, fail, ApiError } from "@/lib/api";
import { getUserRoleNames, requireStaff } from "@/services/auth.service";
import { notifyUser } from "@/services/notification.service";
import { sendCreditEmail } from "@/lib/mail";
import { prisma } from "@/lib/prisma";

const schema = z.object({
  userId: z.string().min(1),
  // Cap at ~$21.47M — balanceCents is a 32-bit Int column (max 2,147,483,647 cents).
  amount: z.number().positive("Amount must be greater than zero").max(21_474_836, "Amount exceeds the maximum storable balance (~$21.5M)"),
});

const fmt = (cents: number) => `$${(cents / 100).toFixed(2)}`;

// POST /api/v1/admin/users/credit — ADMIN/SUPER_ADMIN credits a user's wallet.
export async function POST(request: Request) {
  await connection();
  try {
    const staff = await requireStaff();
    if (!getUserRoleNames(staff).some((r) => r === "ADMIN" || r === "SUPER_ADMIN")) {
      throw new ApiError(403, "FORBIDDEN", "Only admins can credit user balances");
    }
    const { userId, amount } = schema.parse(await request.json());
    const cents = Math.round(amount * 100);

    const target = await prisma.user.findUnique({ where: { id: userId } });
    if (!target) throw new ApiError(404, "NOT_FOUND", "User not found");

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { balanceCents: { increment: cents } },
    });

    await notifyUser(
      userId, "PAYMENT", "Account credited",
      `${fmt(cents)} was credited to your account. New balance: ${fmt(updated.balanceCents)}.`,
      "/dashboard"
    );
    await sendCreditEmail(target.email, target.firstName, cents, updated.balanceCents);

    return ok({ userId, balanceCents: updated.balanceCents }, "Balance credited");
  } catch (error) {
    return fail(error);
  }
}
