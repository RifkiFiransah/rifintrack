"use client";

import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import {
  compareText,
  SortSelect,
  useSorted,
  type SortOption,
} from "@/components/ui/sort";
import {
  DATE_FILTER_LABELS,
  DATE_FILTER_MODES,
  dateFilterInputValue,
  describeDateFilter,
  type DateFilter,
  type DateFilterMode,
} from "@/lib/date-range";
import { formatDate, formatRupiah } from "@/lib/money";
import type { AccountView } from "@/services/account.service";
import type { CategoryView } from "@/services/category.service";
import type { TransactionView } from "@/services/transaction.service";

const TYPE_LABELS: Record<string, string> = {
  INCOME: "Pemasukan",
  EXPENSE: "Pengeluaran",
  TRANSFER: "Transfer",
  OPENING_BALANCE: "Saldo awal",
  ADJUSTMENT: "Penyesuaian",
  REVERSAL: "Reversal",
};

type AccountType = AccountView["type"];

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  BANK: "Bank",
  E_WALLET: "E-Wallet",
  CASH: "Tunai",
  OTHER: "Lainnya",
};

export function CategoryDetail({
  category,
  accounts,
  transactions,
  dateFilter,
}: {
  category: CategoryView;
  accounts: AccountView[];
  transactions: TransactionView[];
  dateFilter: DateFilter;
}) {
  const [search, setSearch] = useState("");
  const [filterAccount, setFilterAccount] = useState("ALL");
  const [filterAccountType, setFilterAccountType] = useState<"ALL" | AccountType>(
    "ALL",
  );
  const [periodMode, setPeriodMode] = useState<DateFilterMode>(dateFilter.mode);

  const accountTypeById = new Map(
    accounts.map((account) => [account.id, account.type]),
  );
  const isIncome = category.type === "INCOME";

  const filtered = transactions.filter((transaction) => {
    if (filterAccount !== "ALL" && transaction.accountId !== filterAccount) {
      return false;
    }
    if (
      filterAccountType !== "ALL" &&
      (!transaction.accountId ||
        accountTypeById.get(transaction.accountId) !== filterAccountType)
    ) {
      return false;
    }
    const query = search.trim().toLowerCase();
    if (!query) return true;

    return [
      transaction.description,
      transaction.category?.name,
      transaction.account?.name,
    ]
      .filter((value): value is string => Boolean(value))
      .some((value) => value.toLowerCase().includes(query));
  });

  const total = filtered.reduce(
    (sum, transaction) =>
      transaction.status === "VOIDED" ? sum : sum + transaction.amount,
    0,
  );
  const average =
    filtered.length > 0 ? Math.round(total / filtered.length) : 0;

  const titleOf = (transaction: TransactionView) =>
    transaction.description ||
    transaction.category?.name ||
    TYPE_LABELS[transaction.type] ||
    "Transaksi";

  const sortOptions: SortOption<TransactionView>[] = [
    { value: "default", label: "Urutan default" },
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
      compare: (a, b) => compareText(titleOf(a), titleOf(b)),
    },
    {
      value: "title_desc",
      label: "Nama Z-A",
      compare: (a, b) => compareText(titleOf(b), titleOf(a)),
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
      <div>
        <Link
          href="/categories"
          className="text-xs font-medium text-primary hover:text-primary-hover"
        >
          ← Kembali ke kategori
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold tracking-tight text-text">
            {category.name}
          </h1>
          <Badge tone={isIncome ? "success" : "danger"}>
            {isIncome ? "Pemasukan" : "Pengeluaran"}
          </Badge>
          {category.isDefault ? <Badge>Default</Badge> : null}
          {category.isArchived ? <Badge tone="warning">Arsip</Badge> : null}
        </div>
        <p className="mt-1 text-sm text-text-secondary">
          {describeDateFilter(dateFilter)} • {filtered.length} transaksi
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="card px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
            Total {isIncome ? "pemasukan" : "pengeluaran"}
          </p>
          <p
            className={`mt-1 truncate text-base font-bold ${
              isIncome ? "text-success-text" : "text-danger"
            }`}
          >
            {formatRupiah(total)}
          </p>
        </div>
        <div className="card px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
            Jumlah transaksi
          </p>
          <p className="mt-1 truncate text-base font-bold text-text">
            {filtered.length}
          </p>
        </div>
        <div className="card px-4 py-3">
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
            Rata-rata per transaksi
          </p>
          <p className="mt-1 truncate text-base font-bold text-text">
            {formatRupiah(average)}
          </p>
        </div>
      </div>

      <form
        action={`/categories/${category.id}`}
        method="get"
        className="flex flex-wrap items-end gap-3 card p-5"
      >
        <div className="space-y-1.5">
          <label
            htmlFor="category-period"
            className="block text-sm font-medium text-text"
          >
            Periode
          </label>
          <Select
            id="category-period"
            name="period"
            value={periodMode}
            onChange={(event) =>
              setPeriodMode(event.target.value as DateFilterMode)
            }
            className="w-44"
          >
            {DATE_FILTER_MODES.map((mode) => (
              <option key={mode} value={mode}>
                {DATE_FILTER_LABELS[mode]}
              </option>
            ))}
          </Select>
        </div>

        {periodMode === "CUSTOM" ? (
          <>
            <div className="space-y-1.5">
              <label
                htmlFor="category-from"
                className="block text-sm font-medium text-text"
              >
                Dari tanggal
              </label>
              <Input
                id="category-from"
                name="from"
                type="date"
                defaultValue={dateFilter.from ?? ""}
                className="w-44"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="category-to"
                className="block text-sm font-medium text-text"
              >
                Sampai tanggal
              </label>
              <Input
                id="category-to"
                name="to"
                type="date"
                defaultValue={dateFilter.to ?? ""}
                className="w-44"
              />
            </div>
          </>
        ) : periodMode === "ALL" ? null : (
          <div className="space-y-1.5">
            <label
              htmlFor="category-period-date"
              className="block text-sm font-medium text-text"
            >
              {periodMode === "DAY"
                ? "Tanggal"
                : periodMode === "MONTH"
                  ? "Bulan"
                  : "Tahun"}
            </label>
            {periodMode === "YEAR" ? (
              <Input
                id="category-period-date"
                name="date"
                type="number"
                min={2000}
                max={2100}
                step={1}
                defaultValue={dateFilterInputValue(dateFilter)}
                className="w-44"
              />
            ) : (
              <Input
                id="category-period-date"
                name="date"
                type={periodMode === "MONTH" ? "month" : "date"}
                defaultValue={dateFilterInputValue(dateFilter)}
                className="w-44"
              />
            )}
          </div>
        )}

        <Button type="submit" variant="secondary">
          Terapkan
        </Button>
      </form>

      <div className="card">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-6 py-4">
          <h2 className="text-sm font-semibold text-text">
            Item transaksi kategori
          </h2>
          <SortSelect
            options={sortOptions}
            value={sortValue}
            onChange={setSortValue}
            ariaLabel="Urutkan transaksi kategori"
          />
        </div>

        <div className="flex flex-col gap-3 border-b border-border px-6 py-4 sm:flex-row">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari transaksi..."
            aria-label="Cari transaksi kategori"
          />
          <Select
            value={filterAccount}
            onChange={(event) => setFilterAccount(event.target.value)}
            aria-label="Filter rekening"
            className="sm:w-48"
          >
            <option value="ALL">Semua rekening</option>
            {accounts.map((account) => (
              <option key={account.id} value={account.id}>
                {account.name}
              </option>
            ))}
          </Select>
          <Select
            value={filterAccountType}
            onChange={(event) =>
              setFilterAccountType(event.target.value as "ALL" | AccountType)
            }
            aria-label="Filter kategori rekening"
            className="sm:w-44"
          >
            <option value="ALL">Semua kategori rekening</option>
            {(Object.keys(ACCOUNT_TYPE_LABELS) as AccountType[]).map((value) => (
              <option key={value} value={value}>
                {ACCOUNT_TYPE_LABELS[value]}
              </option>
            ))}
          </Select>
        </div>

        {filtered.length === 0 ? (
          <p className="px-6 py-8 text-sm text-text-secondary">
            Tidak ada transaksi yang cocok.
          </p>
        ) : (
          <>
            <ul className="divide-y divide-border">
              {pagination.visible.map((transaction) => {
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
                          {titleOf(transaction)}
                        </p>
                        {isVoid ? <Badge tone="warning">Void</Badge> : null}
                      </div>
                      <p className="mt-0.5 text-xs text-text-secondary">
                        {formatDate(transaction.transactionDate)} •{" "}
                        {transaction.account?.name ?? "-"}
                      </p>
                    </div>
                    <span
                      className={`whitespace-nowrap text-sm font-semibold ${
                        isIncome ? "text-success-text" : "text-danger"
                      }`}
                    >
                      {isIncome ? "+" : "-"}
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
