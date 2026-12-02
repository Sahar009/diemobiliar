// Idempotent production schema sync — safe to run repeatedly.
// Applies schema changes that can't use `prisma migrate` (hosted DB without
// shadow-database permissions), skipping anything already present.
//
// Usage:
//   npm run db:ensure                          # uses DATABASE_URL env / .env
//   npm run db:ensure -- "mysql://u:p@host/db" # pass the URL explicitly
//
// On Plesk, env vars are injected into the app process but NOT into npm
// script runs — so pass the live DATABASE_URL as the argument.

import { PrismaClient } from "@prisma/client";

const url = process.argv[2] ?? process.env.DATABASE_URL;
if (!url) {
  console.error(
    'DATABASE_URL not found. Pass it explicitly:\n' +
    '  npm run db:ensure -- "mysql://USER:PASSWORD@HOST:3306/DB_NAME"'
  );
  process.exit(1);
}

const prisma = new PrismaClient({ datasourceUrl: url });

// Add new entries here for future manual column/table changes.
const steps = [
  {
    name: "documents.locked",
    check: `SELECT COUNT(*) AS n FROM information_schema.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = 'documents'
              AND COLUMN_NAME = 'locked'`,
    apply: "ALTER TABLE `documents` ADD COLUMN `locked` BOOLEAN NOT NULL DEFAULT FALSE",
  },
];

try {
  for (const s of steps) {
    const rows = await prisma.$queryRawUnsafe(s.check);
    const present = Number(rows[0]?.n ?? 0) > 0;
    if (present) {
      console.log(`– already present: ${s.name}`);
    } else {
      await prisma.$executeRawUnsafe(s.apply);
      console.log(`✓ applied: ${s.name}`);
    }
  }
  console.log("Done — schema is in sync.");
} finally {
  await prisma.$disconnect();
}
