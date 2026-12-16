"use client";

import { useQuery } from "@tanstack/react-query";

import KPI from "@/components/dashboard/KPI";
import { getAnalytics, type MonthlyAnalyticsDto } from "@/lib/api/analytics";
import { formatMoney, formatSignedMoney } from "@/lib/format";

// This month's income, expenses and net, from the same data as the cash-flow
// chart. Months are UTC, like /api/analytics/monthly.
export function MonthSummary() {
  const {
    data = [],
    isLoading,
    isError,
  } = useQuery<MonthlyAnalyticsDto[]>({
    queryKey: ["analytics", "monthly"],
    queryFn: getAnalytics,
  });

  if (isError) {
    return (
      <div className="rounded-2xl border bg-white p-4 text-sm text-red-500 shadow-sm">
        Failed to load this month&apos;s summary.
      </div>
    );
  }

  const currentKey = new Date().toISOString().slice(0, 7);
  const month = data.find((m) => m.key === currentKey);
  const income = month?.income ?? 0;
  const expense = month?.expense ?? 0;
  const net = income - expense;

  const show = (value: string) => (isLoading ? "…" : value);

  return (
    <section aria-labelledby="month-summary-heading" className="space-y-3">
      <h2 id="month-summary-heading" className="font-semibold text-slate-700">
        This month
      </h2>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <KPI
          label="Income"
          value={show(formatMoney(income))}
          valueClassName="text-emerald-600"
        />
        <KPI
          label="Expenses"
          value={show(formatMoney(expense))}
          valueClassName="text-red-600"
        />
        <KPI
          label="Net"
          value={show(formatSignedMoney(net))}
          valueClassName={net < 0 ? "text-red-600" : "text-slate-800"}
        />
      </div>
    </section>
  );
}
