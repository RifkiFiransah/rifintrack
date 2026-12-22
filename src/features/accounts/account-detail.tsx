"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import {
  compareText,
  SortSelect,
  useSorted,
  type SortOption,
} from "@/components/ui/sort";
import { formatDate, formatRupiah } from "@/lib/money";
import type { AccountView } from "@/services/account.service";
import type { TransactionView } from "@/services/transaction.service";

const TYPE_LABELS: Record<string, string> = {
  INCOME: "Pemasukan",
  EXPENSE: "Pengeluaran",
  TRANSFER: "Transfer",
  OPENING_BALANCE: "Saldo awal",
  ADJUSTMENT: "Penyesuaian",
  REVERSAL: "Reversal",
};

const ACCOUNT_TYPE_LABELS: Record<AccountView["type"], string> = {
  BANK: "Bank",
  E_WALLET: "E-Wallet",
  CASH: "Tunai",
  OTHER: "Lainnya",
};

type Flow = "IN" | "OUT" | null;

function flowOf(transaction: TransactionView, accountId: string): Flow {
  if (transaction.sourceAccountId === accountId) return "OUT";
  if (transaction.destinationAccountId === accountId) return "IN";
  if (transaction.accountId !== accountId) return null;
  if (
    transaction.type === "INCOME" ||
    transaction.type === "OPENING_BALANCE"
  ) {
    return "IN";
  }
  if (transaction.type === "EXPENSE") return "OUT";
  return null;
}

export function AccountDetail({
  account,
  transactions,
}: {
  account: AccountView;
  transactions: TransactionView[];
}) {
  const [flowFilter, setFlowFilter] = useState<"ALL" | "IN" | "OUT">("ALL");
  const [search, setSearch] = useState("");

  const items = transactions.map((transaction) => ({
    transaction,
    flow: flowOf(transaction, account.id),
  }));

  const totals = items.reduce(
    (acc, item) => {
      if (item.transaction.status === "VOIDED") return acc;
      if (item.flow === "IN") acc.income += item.transaction.amount;
      if (item.flow === "OUT") acc.expense += item.transaction.amount;
      return acc;
    },
    { income: 0, expense: 0 },
  );

  const filtered = items.filter((item) => {
    if (flowFilter !== "ALL" && item.flow !== flowFilter) return false;
    const query = search.trim().toLowerCase();
    if (!query) return true;

    return [
      item.transaction.description,
      item.transaction.category?.name,
      item.transaction.account?.name,
      item.transaction.sourceAccount?.name,
      item.transaction.destinationAccount?.name,
    ]
      .filter((value): value is string => Boolean(value))
      .some((value) => value.toLowerCase().includes(query));
  });

  const titleOf = (transaction: TransactionView) =>
    transaction.description ||
    transaction.category?.name ||
    TYPE_LABELS[transaction.type] ||
    "Transaksi";

  const sortOptions: SortOption<(typeof items)[number]>[] = [
    { value: "default", label: "Urutan default" },
    {
      value: "date_desc",
      label: "Tanggal terbaru",
      compare: (a, b) =>
        b.transaction.transactionDate.localeCompare(
          a.transaction.transactionDate,
        ),
    },
    {
      value: "date_asc",
      label: "Tanggal terlama",
      compare: (a, b) =>
        a.transaction.transactionDate.localeCompare(
          b.transaction.transactionDate,
        ),
    },
    {
      value: "amount_desc",
      label: "Nominal tertinggi",
      compare: (a, b) => b.transaction.amount - a.transaction.amount,
    },
    {
      value: "amount_asc",
      label: "Nominal terendah",
      compare: (a, b) => a.transaction.amount - b.transaction.amount,
    },
    {
      value: "title_asc",
      label: "Nama A-Z",
      compare: (a, b) =>
        compareText(titleOf(a.transaction), titleOf(b.transaction)),
    },
  ];
  const { sorted, sortValue, setSortValue } = useSorted(
    filtered,
    sortOptions,
    "default",
  );
  const pagination = usePagination(sorted, 10);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <Link
            href="/accounts"
            className="text-xs font-medium text-primary hover:text-primary-hover"
          >
            ← Kembali ke rekening
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-text">
              {account.name}
            </h1>
            <Badge>{ACCOUNT_TYPE_LABELS[account.type]}</Badge>
            {account.isArchived ? <Badge tone="warning">Arsip</Badge> : null}
          </div>
          <p className="mt-1 text-sm text-text-secondary">
            {account.institution ?? ACCOUNT_TYPE_LABELS[account.type]} • Dibuka{" "}
            {formatDate(account.openingDate)}
          </p>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="card px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
            Saldo saat ini
          </p>
          <p
            className={`mt-1 truncate text-base font-bold ${
              account.balance < 0 ? "text-danger" : "text-text"
            }`}
          >
            {formatRupiah(account.balance)}
          </p>
        </div>
        <div className="card px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
            Total pemasukan
          </p>
          <p className="mt-1 truncate text-base font-bold text-success-text">
            {formatRupiah(totals.income)}
          </p>
        </div>
        <div className="card px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
            Total pengeluaran
          </p>
          <p className="mt-1 truncate text-base font-bold text-danger">
            {formatRupiah(totals.expense)}
          </p>
        </div>
      </div>

      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
          <div>
            <h2 className="text-sm font-semibold text-text">
              Pemasukan &amp; pengeluaran rekening
            </h2>
            <p className="mt-0.5 text-xs text-text-secondary">
              {filtered.length} transaksi
            </p>
          </div>
          <SortSelect
            options={sortOptions}
            value={sortValue}
            onChange={setSortValue}
            ariaLabel="Urutkan transaksi rekening"
          />
        </div>

        <div className="flex flex-col gap-3 border-b border-border px-6 py-4 sm:flex-row">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari transaksi..."
            aria-label="Cari transaksi rekening"
          />
          <Select
            value={flowFilter}
            onChange={(event) =>
              setFlowFilter(event.target.value as "ALL" | "IN" | "OUT")
            }
            aria-label="Filter arus transaksi"
            className="sm:w-48"
          >
            <option value="ALL">Semua transaksi</option>
            <option value="IN">Pemasukan</option>
            <option value="OUT">Pengeluaran</option>
          </Select>
        </div>

        {filtered.length === 0 ? (
          <p className="px-6 py-8 text-sm text-text-secondary">
            Belum ada transaksi yang cocok untuk rekening ini.
          </p>
        ) : (
          <>
            <ul className="divide-y divide-border">
              {pagination.visible.map(({ transaction, flow }) => {
                const title = titleOf(transaction);

                const meta =
                  transaction.type === "TRANSFER"
                    ? flow === "OUT"
                      ? `Transfer ke ${transaction.destinationAccount?.name ?? "-"}`
                      : `Transfer dari ${transaction.sourceAccount?.name ?? "-"}`
                    : `${transaction.category?.name ?? TYPE_LABELS[transaction.type] ?? "-"}`;

                const isVoid = transaction.status === "VOIDED";

                return (
                  <li
                    key={transaction.id}
                    className={`flex items-center justify-between gap-4 px-6 py-3 ${
                      isVoid ? "opacity-60" : ""
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p
                          className={`truncate text-sm font-medium text-text ${
                            isVoid ? "line-through" : ""
                          }`}
                        >
                          {title}
                        </p>
                        {isVoid ? <Badge tone="warning">Void</Badge> : null}
                      </div>
                      <p className="mt-0.5 text-xs text-text-secondary">
                        {formatDate(transaction.transactionDate)} • {meta}
                      </p>
                    </div>
                    <span
                      className={`whitespace-nowrap text-sm font-semibold ${
                        flow === "IN"
                          ? "text-success-text"
                          : flow === "OUT"
                            ? "text-danger"
                            : "text-text"
                      }`}
                    >
                      {flow === "IN" ? "+" : flow === "OUT" ? "-" : ""}
                      {formatRupiah(transaction.amount)}
                    </span>
                  </li>
                );
              })}
            </ul>
            <Pagination
              page={pagination.page}
              pageCount={pagination.pageCount}
              total={pagination.total}
              pageSize={10}
              onPageChange={pagination.goTo}
            />
          </>
        )}
      </div>
    </div>
  );
}
