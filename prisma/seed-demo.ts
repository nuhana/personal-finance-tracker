// Resets the demo account to ~4 months of sample transactions (see
// lib/demo-data.ts). Production does this every day through the Vercel Cron
// Job in vercel.json; this script is for running it by hand.
//
//   npm run seed:demo
//   npx dotenv -e .env.production.local -- npm run seed:demo   # production
//
// Run `npx prisma db seed` first if the demo user doesn't exist yet.

import { PrismaClient } from "@prisma/client";
import { resetDemoData } from "../lib/demo-data";

const prisma = new PrismaClient();

async function main() {
  // Say which database this is about to reset (host only, never the password).
  const target = process.env.DATABASE_URL?.match(/@([^/:?]+)/)?.[1];
  console.log(`Target database host: ${target ?? "unknown"}`);

  const result = await resetDemoData(prisma);

  console.log(
    `Demo data reset: removed ${result.removed} transactions, added ${result.added}` +
      (result.addedCategories
        ? `, added ${result.addedCategories} missing categories`
        : "") +
      `. Wallet balance: ${result.balance}.`
  );
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
