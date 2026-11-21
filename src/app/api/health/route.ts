import { connection } from "next/server";
import { NextResponse } from "next/server";
import { getEnv } from "@/lib/env";


export async function GET() {
  await connection();
  const env = getEnv();
  return NextResponse.json({
    success: true,
    data: {
      status: "ok",
      service: env.NEXT_PUBLIC_APP_NAME,
      demoMode: env.DEMO_MODE,
      timestamp: new Date().toISOString(),
    },
  });
}
