import { connection } from "next/server";
import { ok, fail, ApiError } from "@/lib/api";
import { prisma } from "@/lib/prisma";

// GET /api/v1/products — published products, optionally filtered by category slug.
export async function GET(request: Request) {
  await connection();
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const featured = searchParams.get("featured") === "true";

    const products = await prisma.product.findMany({
      where: {
        status: "PUBLISHED",
        ...(featured ? { isFeatured: true } : {}),
        ...(category ? { category: { slug: category } } : {}),
      },
      include: {
        category: { select: { slug: true, name: true } },
        plans: {
          where: { isActive: true },
          select: { id: true, code: true, name: true, isDefault: true, sortOrder: true },
          orderBy: { sortOrder: "asc" },
        },
      },
      orderBy: { createdAt: "asc" },
    });
    if (!products.length) throw new ApiError(404, "NOT_FOUND", "No products found");
    return ok(products);
  } catch (error) {
    return fail(error);
  }
}
