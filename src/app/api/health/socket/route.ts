import { connection } from "next/server";
import { NextResponse } from "next/server";
import { getEnv } from "@/lib/env";


export async function GET() {
  await connection();
  const env = getEnv();
  // Socket.IO server runs as a separate process (Phase: communication).
  // Until then report configured-but-not-running status honestly.
  return NextResponse.json({
    success: true,
    data: {
      status: "not_implemented",
      socketUrl: env.NEXT_PUBLIC_SOCKET_URL,
      note: "Socket.IO server is introduced in the communication phase.",
    },
  });
}
