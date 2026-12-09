import type { AccountType, FlowType } from "@prisma/client";

// Created by prisma/seed.ts. It has no password: the only way in is the
// "demo" provider in lib/auth.ts.
export const DEMO_USER_ID = "cmi5zz74k00007q4skczcm7ad";

// Every new user starts with this wallet and these categories, both when
// signing up (app/api/register) and for the seeded demo user (prisma/seed.ts).

export const DEFAULT_WALLET: { name: string; type: AccountType } = {
  name: "Main Wallet",
  type: "BANK",
};

export const DEFAULT_CATEGORIES: {
  name: string;
  type: FlowType;
  color: string;
}[] = [
  { name: "Food & Dining", type: "EXPENSE", color: "#f97316" },
  { name: "Groceries", type: "EXPENSE", color: "#84cc16" },
  { name: "Transport", type: "EXPENSE", color: "#3b82f6" },
  { name: "Rent & Utilities", type: "EXPENSE", color: "#a855f7" },
  { name: "Shopping", type: "EXPENSE", color: "#ec4899" },
  { name: "Entertainment", type: "EXPENSE", color: "#eab308" },
  { name: "Health", type: "EXPENSE", color: "#ef4444" },
  { name: "Education", type: "EXPENSE", color: "#0ea5e9" },
  { name: "Other Expenses", type: "EXPENSE", color: "#78716c" },
  { name: "Salary", type: "INCOME", color: "#22c55e" },
  { name: "Freelance", type: "INCOME", color: "#14b8a6" },
  { name: "Other Income", type: "INCOME", color: "#64748b" },
];
