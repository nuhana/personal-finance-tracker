import { PrismaClient } from "@prisma/client";
import {
  DEFAULT_CATEGORIES,
  DEFAULT_WALLET,
  DEMO_USER_ID,
} from "../lib/default-data";

const prisma = new PrismaClient();

async function main() {
  // The demo user has no password; it signs in through the "demo" provider.
  const user = await prisma.user.upsert({
    where: {
      id: DEMO_USER_ID,
    },
    update: {},
    create: {
      id: DEMO_USER_ID,
      email: "demo@finance-tracker.com",
      name: "Demo User",
    },
  });

  const existingAccount = await prisma.account.findFirst({
    where: {
      userId: user.id,
    },
  });

  if (!existingAccount) {
    await prisma.account.create({
      data: {
        userId: user.id,
        ...DEFAULT_WALLET,
        balance: 0,
      },
    });
  }

  // Category has no unique constraint, so skip names that already exist
  // to keep the seed safe to re-run.
  const existingCategories = await prisma.category.findMany({
    where: {
      userId: user.id,
    },
    select: {
      name: true,
    },
  });
  const existingNames = new Set(existingCategories.map((c) => c.name));

  await prisma.category.createMany({
    data: DEFAULT_CATEGORIES.filter(
      (category) => !existingNames.has(category.name)
    ).map((category) => ({ ...category, userId: user.id })),
  });

  console.log("Database seeded successfully");
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
