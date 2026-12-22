import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { TransactionAccountBalances } from "@/features/transactions/transaction-account-balances";
import { TransactionBudgetCard } from "@/features/transactions/transaction-budget-card";
import { TransactionManager } from "@/features/transactions/transaction-manager";
import { getSession } from "@/lib/auth";
import {
  getDateFilterRange,
  resolveDateFilter,
  toIsoDate,
  utcToday,
} from "@/lib/date-range";
import { listAccounts } from "@/services/account.service";
import { getBudget } from "@/services/budget.service";
import { listCategories } from "@/services/category.service";
import { listTransactions } from "@/services/transaction.service";

export const metadata: Metadata = {
  title: "Transaksi",
};

export default async function TransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{
    period?: string;
    date?: string;
    from?: string;
    to?: string;
  }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const params = await searchParams;
  const dateFilter = resolveDateFilter(params);
  const range = getDateFilterRange(dateFilter);
  const now = utcToday();

  const [accounts, categories, transactions, budget] = await Promise.all([
    listAccounts(session.user.id),
    listCategories(session.user.id),
    listTransactions(session.user.id, {
      take: 500,
      from: range.from,
      to: range.to,
    }),
    getBudget(session.user.id, now.getUTCFullYear(), now.getUTCMonth() + 1),
  ]);

  const today = toIsoDate(now);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-text">
          Transaksi
        </h1>
        <p className="mt-1 text-sm text-text-secondary">
          Catat pemasukan, pengeluaran, dan transfer antar rekening.
        </p>
      </div>

      <TransactionManager
        accounts={accounts}
        categories={categories}
        transactions={transactions}
        today={today}
        dateFilter={dateFilter}
      />

      <TransactionBudgetCard budget={budget} />

      <TransactionAccountBalances accounts={accounts} />
    </div>
  );
}
