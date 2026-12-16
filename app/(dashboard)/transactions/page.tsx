import { AddTransactionDialog } from "@/components/transactions/AddTransactionForm";
import { TransactionsView } from "@/components/transactions/TransactionsView";

export default function TransactionsPage() {
  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-slate-800">Transactions</h1>

          <p className="text-sm text-slate-500">
            View and manage your income and expenses.
          </p>
        </div>

        <AddTransactionDialog />
      </header>

      <TransactionsView />
    </div>
  );
}
