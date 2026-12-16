"use client";

import { Badge } from "@/components/ui/badge";
import { PaginatedList } from "@/components/ui/pagination";
import { compareText, SortSelect, useSorted, type SortOption } from "@/components/ui/sort";
import { formatDate, formatRupiah } from "@/lib/money";
import type { TransactionView } from "@/services/transaction.service";

const TYPE_LABELS: Record<string, string> = {
  INCOME: "Pemasukan",
  EXPENSE: "Pengeluaran",
  TRANSFER: "Transfer",
  OPENING_BALANCE: "Saldo awal",
  ADJUSTMENT: "Penyesuaian",
  REVERSAL: "Reversal",
};

function transactionTitle(transaction: TransactionView) {
  return (
    transaction.description ||
    transaction.category?.name ||
    TYPE_LABELS[transaction.type] ||
    "Transaksi"
  );
}

export function ReportTransactions({
  transactions,
}: {
  transactions: TransactionView[];
}) {
  const sortOptions: SortOption<TransactionView>[] = [
    { value: "default", label: "Urutan default" },
    {
      value: "amount_desc",
      label: "Nominal tertinggi",
      compare: (a, b) => b.amount - a.amount,
    },
    {
      value: "amount_asc",
      label: "Nominal terendah",
      compare: (a, b) => a.amount - b.amount,
    },
    {
      value: "title_asc",
      label: "Nama A-Z",
      compare: (a, b) =>
        compareText(transactionTitle(a), transactionTitle(b)),
    },
    {
      value: "title_desc",
      label: "Nama Z-A",
      compare: (a, b) =>
        compareText(transactionTitle(b), transactionTitle(a)),
    },
    {
      value: "date_desc",
      label: "Tanggal terbaru",
      compare: (a, b) => b.transactionDate.localeCompare(a.transactionDate),
    },
    {
      value: "date_asc",
      label: "Tanggal terlama",
      compare: (a, b) => a.transactionDate.localeCompare(b.transactionDate),
    },
  ];
  const { sorted, sortValue, setSortValue } = useSorted(
    transactions,
    sortOptions,
    "default",
  );

  return (
    <section className="card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <h2 className="text-base font-semibold text-text">
          Transaksi pada periode
        </h2>
        {transactions.length > 0 ? (
          <SortSelect
            options={sortOptions}
            value={sortValue}
            onChange={setSortValue}
            ariaLabel="Urutkan transaksi periode"
          />
        ) : null}
      </div>

      {transactions.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-text-secondary">
          Tidak ada transaksi pada periode ini.
        </p>
      ) : (
        <PaginatedList listClassName="divide-y divide-border">
          {sorted.map((transaction) => (
            <li
              key={transaction.id}
              className={`flex items-center justify-between gap-4 px-5 py-3 ${
                transaction.status === "VOIDED" ? "opacity-60" : ""
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="truncate text-sm font-medium text-text">
                    {transactionTitle(transaction)}
                  </p>
                  {transaction.status === "VOIDED" ? (
                    <Badge tone="warning">Void</Badge>
                  ) : null}
                </div>
                <p className="mt-0.5 text-xs text-text-secondary">
                  {formatDate(transaction.transactionDate)} •{" "}
                  {TYPE_LABELS[transaction.type] ?? transaction.type}
                  {transaction.type === "TRANSFER"
                    ? ` • ${transaction.sourceAccount?.name ?? "-"} → ${
                        transaction.destinationAccount?.name ?? "-"
                      }`
                    : ` • ${transaction.account?.name ?? "-"}`}
                </p>
              </div>
              <span
                className={`whitespace-nowrap text-sm font-semibold ${
                  transaction.type === "INCOME"
                    ? "text-success-text"
                    : transaction.type === "EXPENSE"
                      ? "text-danger"
                      : "text-text"
                }`}
              >
                {transaction.type === "INCOME"
                  ? "+"
                  : transaction.type === "EXPENSE"
                    ? "-"
                    : ""}
                {formatRupiah(transaction.amount)}
              </span>
            </li>
          ))}
        </PaginatedList>
      )}
    </section>
  );
}
