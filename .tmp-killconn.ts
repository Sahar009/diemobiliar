import { PrismaClient } from "@prisma/client";

// Kill every other connection to this MySQL server.
// Run: npx tsx .tmp-killconn.ts
async function main() {
  const p = new PrismaClient();
  try {
    const me = await p.$queryRawUnsafe<{ id: bigint | number }[]>("SELECT CONNECTION_ID() AS id");
    const myId = Number(me[0].id);
    console.log("my connection id:", myId);

    // information_schema.PROCESSLIST has stable column names (unlike SHOW PROCESSLIST via Prisma).
    const rows = await p.$queryRawUnsafe<
      { ID: bigint | number; USER: string; HOST: string; DB: string | null; COMMAND: string; TIME: number; STATE: string | null }[]
    >("SELECT ID, USER, HOST, DB, COMMAND, TIME, STATE FROM information_schema.PROCESSLIST");

    console.log("visible connections:", rows.length);
    let killed = 0;
    for (const r of rows) {
      const id = Number(r.ID);
      console.log(` - id=${id} user=${r.USER} host=${r.HOST} db=${r.DB ?? "-"} cmd=${r.COMMAND} time=${r.TIME}s state=${r.STATE ?? "-"}`);
      if (id === myId) continue;
      try {
        await p.$executeRawUnsafe(`KILL ${id}`);
        console.log(`   killed ${id}`);
        killed++;
      } catch (e) {
        console.log(`   kill failed: ${(e as Error).message.split("\n")[0]}`);
      }
    }
    console.log(`done — killed ${killed} connection(s)`);
  } finally {
    await p.$disconnect();
  }
}

main().catch((e) => {
  console.error("ERR:", (e as Error).message);
  process.exit(1);
});
