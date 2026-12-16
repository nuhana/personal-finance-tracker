export type MonthlyAnalyticsDto = {
  // UTC month, e.g. "2026-12".
  key: string;
  // Display label, e.g. "Dec 2026".
  month: string;
  income: number;
  expense: number;
};

export type AnalyticsDto = MonthlyAnalyticsDto[];

export async function getAnalytics(): Promise<AnalyticsDto> {
  const res = await fetch("/api/analytics/monthly", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to load analytics");
  return res.json();
}
