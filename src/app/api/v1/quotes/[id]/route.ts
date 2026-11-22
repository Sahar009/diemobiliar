import { connection } from "next/server";
import { ok, fail, ApiError } from "@/lib/api";
import { getCurrentUser } from "@/services/auth.service";
import { getUserQuote, deleteUserQuote } from "@/services/quote-engine.service";

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Authentication required");
  return user;
}

// GET /api/v1/quotes/[id] — quote detail (owner only).
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  try {
    const user = await requireUser();
    const { id } = await params;
    const quote = await getUserQuote(user.id, id);
    return ok(quote);
  } catch (error) {
    return fail(error);
  }
}

// DELETE /api/v1/quotes/[id] — delete a saved quote (owner only).
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await connection();
  try {
    const user = await requireUser();
    const { id } = await params;
    await deleteUserQuote(user.id, id);
    return ok(null, "Quote deleted");
  } catch (error) {
    return fail(error);
  }
}
