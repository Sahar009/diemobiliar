import { connection } from "next/server";
import { ok, fail, ApiError } from "@/lib/api";
import { getCurrentUser } from "@/services/auth.service";
import { listUserQuotes, saveQuote } from "@/services/quote-engine.service";
import { notifyUser } from "@/services/notification.service";

async function requireUser() {
  const user = await getCurrentUser();
  if (!user) throw new ApiError(401, "UNAUTHENTICATED", "Sign in to save and view quotes");
  return user;
}

// GET /api/v1/quotes — current user's saved quotes.
export async function GET() {
  await connection();
  try {
    const user = await requireUser();
    const quotes = await listUserQuotes(user.id);
    return ok(quotes);
  } catch (error) {
    return fail(error);
  }
}

// POST /api/v1/quotes — calculate server-side and persist the quote.
export async function POST(request: Request) {
  await connection();
  try {
    const user = await requireUser();
    const body = await request.json();
    const quote = await saveQuote(user.id, body);
    const ref = typeof (quote as { reference?: unknown }).reference === "string" ? ` ${(quote as { reference: string }).reference}` : "";
    await notifyUser(user.id, "QUOTE", "Quote saved", `Your quote${ref} was calculated and saved. You can continue it into an application anytime.`, "/dashboard/quotes");
    return ok(quote, "Quote saved", 201);
  } catch (error) {
    return fail(error);
  }
}
