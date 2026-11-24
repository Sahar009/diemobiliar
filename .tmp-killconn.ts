import { PrismaClient } from "@prisma/client";
async function main() {
  const p = new PrismaClient();
  try {
    const me = await p.$queryRawUnsafe<any[]>("SELECT CONNECTION_ID() AS id");
    const myId = Number(me[0].id ?? me[0].ID);
    console.log("my connection id:", myId);
    const rows = await p.$queryRawUnsafe<any[]>("SHOW PROCESSLIST");
    console.log("visible connections:", rows.length);
    for (const r of rows) {
      const id = Number(r.Id ?? r.ID);
      console.log(` - id=${id} user=${r.User} host=${r.Host} state=${r.State} time=${r.Time}`);
      if (id !== myId) {
        try {
          await p.$executeRawUnsafe(`KILL ${id}`);
          console.log(`   killed ${id}`);
        } catch (e: any) {
          console.log(`   kill failed: ${e.message.split("\n")[0]}`);
        }
      }
    }
  } finally { await p.$disconnect(); }
}
main().catch(e => { console.error("ERR:", e.message); process.exit(1); });
