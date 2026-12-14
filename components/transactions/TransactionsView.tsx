"use client";

import { useState } from "react";

import {
  TransactionTable,
  type TransactionFilter,
} from "@/components/transactions/TransactionTable";

// Search and type filter for the transactions page. Filtering happens in the
// browser, on the list React Query already holds.
export function TransactionsView() {
  const [search, setSearch] = useState("");
  const [type, setType] = useState<TransactionFilter["type"]>("");

  return (
    <>
      <div className="flex flex-col gap-3 rounded-2xl border bg-white p-4 sm:flex-row">
        <input
          type="search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by description or category..."
          aria-label="Search transactions"
          className="min-w-0 flex-1 rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-500"
        />

        <select
          value={type}
          onChange={(e) => setType(e.target.value as TransactionFilter["type"])}
          aria-label="Transaction type"
          className="rounded-lg border px-3 py-2 text-sm"
        >
          <option value="">All types</option>
          <option value="INCOME">Income</option>
          <option value="EXPENSE">Expense</option>
        </select>
      </div>

      <TransactionTable filter={{ search, type }} />
    </>
  );
}
