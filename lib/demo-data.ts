// Sample data for the demo account, so "Try the demo" shows a populated
// dashboard: a few months of cash flow for the chart, and this month vs. last
// month for the AI spending insights.
//
// Used by `npm run seed:demo` (prisma/seed-demo.ts) and by the daily Vercel
// Cron Job (app/api/cron/reset-demo). Takes the Prisma client as an argument
// instead of importing lib/prisma, so the seed script can use it too.

import { Prisma, type PrismaClient } from "@prisma/client";
import { DEFAULT_CATEGORIES, DEMO_USER_ID } from "./default-data";

// Full months before the current one; the current month is filled up to today.
const PAST_MONTHS = 3;

// Small seeded random generator (mulberry32): amounts look natural but are
// the same on every run.
function createRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Plan = {
  day: number;
  amount: number; // signed: income positive, expense negative
  category: (typeof DEFAULT_CATEGORIES)[number]["name"] | null;
  note: string;
};

// The transactions for one month. `index` makes months differ a little, so
// the insights have changes to talk about.
function monthPlan(index: number, random: () => number): Plan[] {
  const between = (min: number, max: number) =>
    Math.round((min + random() * (max - min)) * 100) / 100;
  const pick = <T>(items: T[]) => items[Math.floor(random() * items.length)];

  const plan: Plan[] = [
    { day: 1, amount: 3200, category: "Salary", note: "Monthly salary" },
    { day: 1, amount: -1150, category: "Rent & Utilities", note: "Rent" },
    {
      day: 12,
      amount: -between(70, 120),
      category: "Rent & Utilities",
      note: "Electricity and water",
    },
    {
      day: 14,
      amount: -39.99,
      category: "Rent & Utilities",
      note: "Internet",
    },
    {
      day: 2,
      amount: -49,
      category: "Transport",
      note: "Monthly transit pass",
    },
    {
      day: 5,
      amount: -12.99,
      category: "Entertainment",
      note: "Music streaming",
    },
    {
      day: 9,
      amount: -15.99,
      category: "Entertainment",
      note: "Video streaming",
    },
  ];

  // Weekly groceries.
  for (const day of [3, 10, 17, 24]) {
    plan.push({
      day,
      amount: -between(55, 115),
      category: "Groceries",
      note: pick([
        "Weekly groceries",
        "Supermarket",
        "Groceries and household",
      ]),
    });
  }

  // Eating out: more in some months than others.
  const meals = 4 + (index % 3) * 2;
  for (let i = 0; i < meals; i++) {
    plan.push({
      day: 2 + Math.floor(random() * 26),
      amount: -between(9, 48),
      category: "Food & Dining",
      note: pick([
        "Lunch near work",
        "Dinner with friends",
        "Coffee and pastry",
        "Takeaway pizza",
        "Brunch",
      ]),
    });
  }

  // Taxi or ride-share now and then.
  for (let i = 0; i < 1 + (index % 2); i++) {
    plan.push({
      day: 4 + Math.floor(random() * 22),
      amount: -between(11, 26),
      category: "Transport",
      note: "Taxi home",
    });
  }

  // Shopping.
  for (let i = 0; i < 2; i++) {
    plan.push({
      day: 6 + Math.floor(random() * 20),
      amount: -between(25, 140),
      category: "Shopping",
      note: pick([
        "New shoes",
        "Clothes",
        "Home supplies",
        "Gift for a friend",
      ]),
    });
  }

  if (index % 2 === 0) {
    plan.push({
      day: 18,
      amount: between(450, 900),
      category: "Freelance",
      note: "Freelance web project",
    });
    plan.push({
      day: 20,
      amount: -24,
      category: "Entertainment",
      note: "Cinema tickets",
    });
  }
  if (index % 3 === 1) {
    plan.push({
      day: 16,
      amount: -between(30, 65),
      category: "Health",
      note: "Pharmacy",
    });
  }
  if (index === 1) {
    plan.push({
      day: 8,
      amount: -29,
      category: "Education",
      note: "Online course",
    });
  }
  if (index === 2) {
    plan.push({
      day: 22,
      amount: -60,
      category: "Other Expenses",
      note: "Haircut",
    });
  }
  // One uncategorized expense, as real users have them too.
  if (index === 0) {
    plan.push({ day: 7, amount: -18.5, category: null, note: "Parking" });
  }

  return plan;
}

export type DemoResetResult = {
  removed: number;
  added: number;
  addedCategories: number;
  balance: string;
};

// RESETS the demo account: deletes its transactions, adds sample ones dated
// relative to `now`, and recalculates the wallet balance, all in one database
// transaction. Only the demo user's data is touched. Safe to run repeatedly.
export async function resetDemoData(
  prisma: PrismaClient,
  now = new Date()
): Promise<DemoResetResult> {
  const user = await prisma.user.findUnique({
    where: { id: DEMO_USER_ID },
    select: { id: true },
  });
  if (!user) {
    throw new Error(
      "Demo user not found. Run `npx prisma db seed` first to create it."
    );
  }

  const wallet = await prisma.account.findFirst({
    where: { userId: DEMO_USER_ID },
    select: { id: true },
  });
  if (!wallet) {
    throw new Error("Demo wallet not found. Run `npx prisma db seed` first.");
  }

  // Add any default category the demo account is missing (older databases
  // were seeded before some categories existed).
  const existing = await prisma.category.findMany({
    where: { userId: DEMO_USER_ID },
    select: { name: true },
  });
  const missing = DEFAULT_CATEGORIES.filter(
    (c) => !existing.some((e) => e.name === c.name)
  );
  if (missing.length > 0) {
    await prisma.category.createMany({
      data: missing.map((c) => ({ ...c, userId: DEMO_USER_ID })),
    });
  }
  const categories = await prisma.category.findMany({
    where: { userId: DEMO_USER_ID },
    select: { id: true, name: true, type: true },
  });

  // Build the transactions, oldest month first. Dates are noon UTC, so no
  // time zone moves a transaction into another day or month.
  const random = createRandom(20261209);
  const data: Prisma.TransactionCreateManyInput[] = [];
  // Today's transactions are included even if noon hasn't come yet (the cron
  // runs at 03:00 UTC), so the 1st of a month isn't empty.
  const endOfToday = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1
  );

  for (let offset = PAST_MONTHS; offset >= 0; offset--) {
    const year = now.getUTCFullYear();
    const month = now.getUTCMonth() - offset;
    const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();

    for (const item of monthPlan(offset, random)) {
      const date = new Date(
        Date.UTC(year, month, Math.min(item.day, daysInMonth), 12)
      );
      if (date.getTime() >= endOfToday) continue; // nothing after today

      const type = item.amount >= 0 ? "INCOME" : "EXPENSE";
      const category = item.category
        ? categories.find((c) => c.name === item.category && c.type === type)
        : null;
      if (item.category && !category) {
        throw new Error(`Category "${item.category}" (${type}) not found`);
      }

      data.push({
        userId: DEMO_USER_ID,
        accountId: wallet.id,
        categoryId: category?.id ?? null,
        amount: new Prisma.Decimal(item.amount.toFixed(2)),
        date,
        note: item.note,
      });
    }
  }

  // The balance is the sum of the transactions, computed with Decimal so no
  // floating-point error creeps in.
  const balance = data.reduce(
    (sum, t) => sum.plus(t.amount as Prisma.Decimal),
    new Prisma.Decimal(0)
  );

  // Replace everything at once: if any step fails, the demo is left as it was.
  const [deleted] = await prisma.$transaction([
    prisma.transaction.deleteMany({ where: { userId: DEMO_USER_ID } }),
    prisma.transaction.createMany({ data }),
    prisma.account.update({ where: { id: wallet.id }, data: { balance } }),
  ]);

  return {
    removed: deleted.count,
    added: data.length,
    addedCategories: missing.length,
    balance: balance.toFixed(2),
  };
}
