import { connection } from "next/server";
import { ok, fail } from "@/lib/api";
import { calculateQuote } from "@/services/quote-engine.service";

// POST /api/v1/quotes/calculate — public premium calculation, nothing persisted.
export async function POST(request: Request) {
  await connection();
  try {
    const body = await request.json();
    const result = await calculateQuote(body);
    return ok(result);
  } catch (error) {
    return fail(error);
  }
}
