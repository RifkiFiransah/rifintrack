"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Ban } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MoneyInput } from "@/components/ui/money-input";
import { Pagination, usePagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { compareText, SortSelect, useSorted, type SortOption } from "@/components/ui/sort";
import {
  DATE_FILTER_LABELS,
  DATE_FILTER_MODES,
  dateFilterInputValue,
  describeDateFilter,
  type DateFilter,
  type DateFilterMode,
} from "@/lib/date-range";
import { formatDate, formatRupiah, parseRupiahInput } from "@/lib/money";
import {
  createIdempotencyKey,
  enqueueTransaction,
} from "@/lib/offline-queue";
import type { AccountView } from "@/services/account.service";
import type { CategoryView } from "@/services/category.service";
import type { TransactionView } from "@/services/transaction.service";

type FormType = "INCOME" | "EXPENSE" | "TRANSFER";
type FilterType = "ALL" | FormType;

const TYPE_LABELS: Record<string, string> = {
  INCOME: "Pemasukan",
  EXPENSE: "Pengeluaran",
  TRANSFER: "Transfer",
  OPENING_BALANCE: "Saldo awal",
  ADJUSTMENT: "Penyesuaian",
  REFUND: "Refund",
};

type AccountType = AccountView["type"];

const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  BANK: "Bank",
  E_WALLET: "E-Wallet",
  CASH: "Tunai",
  OTHER: "Lainnya",
};

export function TransactionManager({
  accounts,
  categories,
  transactions,
  today,
  dateFilter,
}: {
  accounts: AccountView[];
  categories: CategoryView[];
  transactions: TransactionView[];
  today: string;
  dateFilter: DateFilter;
}) {
  const router = useRouter();
  const [type, setType] = useState<FormType>("EXPENSE");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<FilterType>("ALL");
  const [filterCategory, setFilterCategory] = useState("ALL");
  const [filterAccountType, setFilterAccountType] = useState<"ALL" | AccountType>("ALL");
  const [periodMode, setPeriodMode] = useState<DateFilterMode>(dateFilter.mode);

  const activeAccounts = accounts.filter((account) => !account.isArchived);
  const accountTypeById = new Map(
    accounts.map((account) => [account.id, account.type]),
  );
  const filterCategories = categories
    .filter((category) => !category.isArchived)
    .sort((a, b) => a.name.localeCompare(b.name, "id"));
  const formCategories = categories.filter(
    (category) => category.type === type && !category.isArchived,
  );

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    setError(null);
    setInfo(null);
    setPending(true);

    const payload: Record<string, unknown> = {
      type,
      amount: parseRupiahInput(String(form.get("amount") ?? "")),
      transactionDate: String(form.get("transactionDate") || today),
      description: String(form.get("description") ?? ""),
      idempotencyKey: createIdempotencyKey(),
    };

    if (type === "TRANSFER") {
      payload.sourceAccountId = form.get("sourceAccountId");
      payload.destinationAccountId = form.get("destinationAccountId");
    } else {
      payload.accountId = form.get("accountId");
      payload.categoryId = form.get("categoryId");
    }

    try {
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json().catch(() => null)) as {
        error?: string;
      } | null;

      if (!response.ok) {
        setError(data?.error ?? "Gagal menyimpan transaksi.");
        return;
      }

      formElement.reset();
      router.refresh();
    } catch {
      enqueueTransaction(payload);
      formElement.reset();
      setInfo(
        "Kamu sedang offline. Transaksi disimpan di perangkat dan akan dikirim otomatis saat koneksi tersedia.",
      );
    } finally {
      setPending(false);
    }
  }

  async function handleVoid(transaction: TransactionView) {
    if (!window.confirm("Batalkan transaksi ini? Saldo akan dikembalikan.")) {
      return;
    }

    setError(null);
    setPending(true);

    try {
      const response = await fetch(`/api/transactions/${transaction.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const data = (await response.json().catch(() => null)) as {
          error?: string;
        } | null;
        setError(data?.error ?? "Gagal membatalkan transaksi.");
        return;
      }

      router.refresh();
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setPending(false);
    }
  }

  const filtered = transactions.filter((transaction) => {
    if (filterType !== "ALL" && transaction.type !== filterType) return false;
    if (filterCategory !== "ALL" && transaction.categoryId !== filterCategory) {
      return false;
    }
    if (filterAccountType !== "ALL") {
      const accountIds = [
        transaction.accountId,
        transaction.sourceAccountId,
        transaction.destinationAccountId,
      ].filter((id): id is string => Boolean(id));
      if (
        !accountIds.some((id) => accountTypeById.get(id) === filterAccountType)
      ) {
        return false;
      }
    }
    const query = search.trim().toLowerCase();
    if (!query) return true;

    return [
      transaction.description,
      transaction.category?.name,
      transaction.account?.name,
      transaction.sourceAccount?.name,
      transaction.destinationAccount?.name,
    ]
      .filter((value): value is string => Boolean(value))
      .some((value) => value.toLowerCase().includes(query));
  });

  const totals = filtered.reduce(
    (acc, transaction) => {
      if (transaction.status === "VOIDED") return acc;
      if (transaction.type === "INCOME") acc.income += transaction.amount;
      if (transaction.type === "EXPENSE") acc.expense += transaction.amount;
      return acc;
    },
    { income: 0, expense: 0 },
  );
  const netTotal = totals.income - totals.expense;

  const transactionTitle = (transaction: TransactionView) =>
    transaction.description ||
    transaction.category?.name ||
    TYPE_LABELS[transaction.type] ||
    "Transaksi";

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
      compare: (a, b) =>
        b.transactionDate.localeCompare(a.transactionDate),
    },
    {
      value: "date_asc",
      label: "Tanggal terlama",
      compare: (a, b) =>
        a.transactionDate.localeCompare(b.transactionDate),
    },
  ];
  const { sorted: sortedTransactions, sortValue, setSortValue } = useSorted(
    filtered,
    sortOptions,
    "default",
  );

  const pagination = usePagination(sortedTransactions, 10);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
      <form
        onSubmit={handleCreate}
        className="form-card self-start"
      >
        <h2 className="text-sm font-semibold text-text">Catat transaksi</h2>

        {error ? (
          <p className="rounded-xl bg-danger-soft px-3 py-2 text-sm text-danger">
            {error}
          </p>
        ) : null}

        {info ? (
          <p className="rounded-xl bg-success-soft px-3 py-2 text-sm text-success-text">
            {info}
          </p>
        ) : null}

        <div className="space-y-1.5">
          <label htmlFor="tx-type" className="block text-sm font-medium text-text">
            Tipe
          </label>
          <Select
            id="tx-type"
            value={type}
            onChange={(event) => setType(event.target.value as FormType)}
          >
            <option value="EXPENSE">Pengeluaran</option>
            <option value="INCOME">Pemasukan</option>
            <option value="TRANSFER">Transfer</option>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="tx-amount" className="block text-sm font-medium text-text">
            Nominal
          </label>
          <MoneyInput
            id="tx-amount"
            name="amount"
            required
            placeholder="0"
          />
        </div>

        <div className="space-y-1.5">
          <label htmlFor="tx-date" className="block text-sm font-medium text-text">
            Tanggal
          </label>
          <Input
            id="tx-date"
            name="transactionDate"
            type="date"
            required
            defaultValue={today}
          />
        </div>

        {type === "TRANSFER" ? (
          <>
            <div className="space-y-1.5">
              <label htmlFor="tx-source" className="block text-sm font-medium text-text">
                Dari rekening
              </label>
              <Select id="tx-source" name="sourceAccountId" required>
                <option value="">Pilih rekening</option>
                {activeAccounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tx-destination" className="block text-sm font-medium text-text">
                Ke rekening
              </label>
              <Select id="tx-destination" name="destinationAccountId" required>
                <option value="">Pilih rekening</option>
                {activeAccounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </Select>
            </div>
          </>
        ) : (
          <>
            <div className="space-y-1.5">
              <label htmlFor="tx-category" className="block text-sm font-medium text-text">
                Kategori
              </label>
              <Select key={type} id="tx-category" name="categoryId" required>
                <option value="">Pilih kategori</option>
                {formCategories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </Select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="tx-account" className="block text-sm font-medium text-text">
                Rekening
              </label>
              <Select id="tx-account" name="accountId" required>
                <option value="">Pilih rekening</option>
                {activeAccounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </Select>
            </div>
          </>
        )}

        <div className="space-y-1.5">
          <label htmlFor="tx-description" className="block text-sm font-medium text-text">
            Keterangan (opsional)
          </label>
          <Input
            id="tx-description"
            name="description"
            maxLength={255}
            placeholder="Makan siang"
          />
        </div>

        <Button type="submit" className="w-full" disabled={pending}>
          {pending ? "Menyimpan..." : "Simpan transaksi"}
        </Button>
      </form>

      <div className="min-w-0 space-y-4">
        <form
          action="/transactions"
          method="get"
          className="form-bar"
        >
          <div className="space-y-1.5">
            <label htmlFor="tx-period" className="block text-sm font-medium text-text">
              Periode
            </label>
            <Select
              id="tx-period"
              name="period"
              value={periodMode}
              onChange={(event) =>
                setPeriodMode(event.target.value as DateFilterMode)
              }
              className="sm:w-44"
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
                <label htmlFor="tx-from" className="block text-sm font-medium text-text">
                  Dari tanggal
                </label>
                <Input
                  id="tx-from"
                  name="from"
                  type="date"
                  defaultValue={dateFilter.from ?? ""}
                  className="sm:w-44"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="tx-to" className="block text-sm font-medium text-text">
                  Sampai tanggal
                </label>
                <Input
                  id="tx-to"
                  name="to"
                  type="date"
                  defaultValue={dateFilter.to ?? ""}
                  className="sm:w-44"
                />
              </div>
            </>
          ) : periodMode === "ALL" ? null : (
            <div className="space-y-1.5">
              <label
                htmlFor="tx-period-date"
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
                  id="tx-period-date"
                  name="date"
                  type="number"
                  min={2000}
                  max={2100}
                  step={1}
                  defaultValue={dateFilterInputValue(dateFilter)}
                  className="sm:w-44"
                />
              ) : (
                <Input
                  id="tx-period-date"
                  name="date"
                  type={periodMode === "MONTH" ? "month" : "date"}
                  defaultValue={dateFilterInputValue(dateFilter)}
                  className="sm:w-44"
                />
              )}
            </div>
          )}

          <Button type="submit" variant="secondary">
            Terapkan
          </Button>
        </form>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Cari transaksi..."
            aria-label="Cari transaksi"
            className="sm:col-span-2"
          />
          <Select
            value={filterCategory}
            onChange={(event) => setFilterCategory(event.target.value)}
            aria-label="Filter kategori"
          >
            <option value="ALL">Semua kategori</option>
            <optgroup label="Pemasukan">
              {filterCategories
                .filter((category) => category.type === "INCOME")
                .map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
            </optgroup>
            <optgroup label="Pengeluaran">
              {filterCategories
                .filter((category) => category.type === "EXPENSE")
                .map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
            </optgroup>
          </Select>
          <Select
            value={filterAccountType}
            onChange={(event) =>
              setFilterAccountType(event.target.value as "ALL" | AccountType)
            }
            aria-label="Filter kategori rekening"
          >
            <option value="ALL">Semua kategori rekening</option>
            {(Object.keys(ACCOUNT_TYPE_LABELS) as AccountType[]).map((value) => (
              <option key={value} value={value}>
                {ACCOUNT_TYPE_LABELS[value]}
              </option>
            ))}
          </Select>
          <Select
            value={filterType}
            onChange={(event) => setFilterType(event.target.value as FilterType)}
            aria-label="Filter tipe"
          >
            <option value="ALL">Semua tipe</option>
            <option value="INCOME">Pemasukan</option>
            <option value="EXPENSE">Pengeluaran</option>
            <option value="TRANSFER">Transfer</option>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 sm:gap-3">
          <div className="card px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
              Pemasukan
            </p>
            <p className="mt-1 truncate text-sm font-bold text-success-text sm:text-base">
              {formatRupiah(totals.income)}
            </p>
          </div>
          <div className="card px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
              Pengeluaran
            </p>
            <p className="mt-1 truncate text-sm font-bold text-danger sm:text-base">
              {formatRupiah(totals.expense)}
            </p>
          </div>
          <div className="card col-span-2 px-4 py-3 sm:col-span-1">
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
              Selisih
            </p>
            <p
              className={`mt-1 truncate text-sm font-bold sm:text-base ${
                netTotal > 0
                  ? "text-success-text"
                  : netTotal < 0
                    ? "text-danger"
                    : "text-text"
              }`}
            >
              {formatRupiah(netTotal)}
            </p>
          </div>
        </div>

        <div className="card">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-4 py-4 sm:px-6">
            <div>
              <h2 className="text-sm font-semibold text-text">Riwayat transaksi</h2>
              <p className="mt-0.5 text-xs text-text-secondary">
                {describeDateFilter(dateFilter)} • {filtered.length} transaksi
              </p>
            </div>
            <SortSelect
              options={sortOptions}
              value={sortValue}
              onChange={setSortValue}
              ariaLabel="Urutkan transaksi"
            />
          </div>
          {filtered.length === 0 ? (
            <p className="px-4 py-8 text-sm text-text-secondary sm:px-6">
              Tidak ada transaksi yang cocok.
            </p>
          ) : (
            <>
              <ul className="divide-y divide-border">
                {pagination.visible.map((transaction) => {
                const title = transactionTitle(transaction);

                const meta =
                  transaction.type === "TRANSFER"
                    ? `${transaction.sourceAccount?.name ?? "-"} → ${
                        transaction.destinationAccount?.name ?? "-"
                      }`
                    : `${transaction.category?.name ?? "-"} • ${
                        transaction.account?.name ?? "-"
                      }`;

                const canVoid =
                  transaction.status === "POSTED" &&
                  transaction.type !== "OPENING_BALANCE";

                return (
                  <li
                    key={transaction.id}
                    className={`flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4 sm:px-6 ${
                      transaction.status === "VOIDED" ? "opacity-60" : ""
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p
                          className={`truncate text-sm font-medium text-text ${
                            transaction.status === "VOIDED" ? "line-through" : ""
                          }`}
                        >
                          {title}
                        </p>
                        {transaction.status === "VOIDED" ? (
                          <Badge tone="warning">Void</Badge>
                        ) : null}
                      </div>
                      <p className="mt-0.5 break-words text-xs text-text-secondary">
                        {formatDate(transaction.transactionDate)} • {meta}
                      </p>
                    </div>
                    <div className="flex items-center justify-end gap-3">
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
                      {canVoid ? (
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          disabled={pending}
                          onClick={() => handleVoid(transaction)}
                        >
                          <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                          Void
                        </Button>
                      ) : null}
                    </div>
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
    </div>
  );
}
