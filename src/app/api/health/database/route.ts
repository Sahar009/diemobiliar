import { connection } from "next/server";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";


export async function GET() {
  await connection();
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ success: true, data: { status: "ok", database: "connected" } });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: "Database unavailable", code: "DB_UNAVAILABLE" },
      { status: 503 }
    );
  }
}
