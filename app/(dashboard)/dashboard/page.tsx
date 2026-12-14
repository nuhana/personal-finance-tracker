import { MonthlyCashFlowChart } from "@/components/analytics/MonthlyCashFlowChart";
import { MonthSummary } from "@/components/dashboard/MonthSummary";
import { AddTransactionDialog } from "@/components/transactions/AddTransactionForm";
import { TransactionsCard } from "@/components/transactions/TransactionsCard";
import { SpendingInsightsCard } from "@/components/dashboard/SpendingInsightsCard";
import { WalletCard } from "@/components/wallet/WalletCard";

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>

      {/* Dashboard Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <MonthSummary />

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-slate-700">Transactions</h2>

              <AddTransactionDialog />
            </div>

            <TransactionsCard limit={5} />
          </div>

          <MonthlyCashFlowChart />
        </div>

        <div className="min-w-0 space-y-6">
          <WalletCard />

          <SpendingInsightsCard />
        </div>
      </div>
    </div>
  );
}
