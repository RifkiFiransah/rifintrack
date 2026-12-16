"use client";

import Link from "next/link";
import { PaginatedList } from "@/components/ui/pagination";
import { compareText, SortSelect, useSorted, type SortOption } from "@/components/ui/sort";
import { formatRupiah } from "@/lib/money";
import type { AccountView } from "@/services/account.service";

const TYPE_LABELS: Record<AccountView["type"], string> = {
  BANK: "Bank",
  E_WALLET: "E-Wallet",
  CASH: "Tunai",
  OTHER: "Lainnya",
};

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function AccountBalances({ accounts }: { accounts: AccountView[] }) {
  const active = accounts.filter((account) => !account.isArchived);
  const total = active.reduce((sum, account) => sum + account.balance, 0);

  const sortOptions: SortOption<AccountView>[] = [
    { value: "default", label: "Urutan default" },
    {
      value: "name_asc",
      label: "Nama A-Z",
      compare: (a, b) => compareText(a.name, b.name),
    },
    {
      value: "name_desc",
      label: "Nama Z-A",
      compare: (a, b) => compareText(b.name, a.name),
    },
    {
      value: "balance_desc",
      label: "Saldo tertinggi",
      compare: (a, b) => b.balance - a.balance,
    },
    {
      value: "balance_asc",
      label: "Saldo terendah",
      compare: (a, b) => a.balance - b.balance,
    },
  ];
  const { sorted: sortedAccounts, sortValue, setSortValue } = useSorted(
    active,
    sortOptions,
    "default",
  );

  return (
    <div className="card">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4">
        <div>
          <h2 className="text-base font-semibold text-text">
            Saldo per rekening
          </h2>
          <p className="mt-0.5 text-xs text-text-secondary">
            {active.length} rekening aktif
          </p>
        </div>
        <div className="flex items-center gap-3">
          {active.length > 0 ? (
            <SortSelect
              options={sortOptions}
              value={sortValue}
              onChange={setSortValue}
              ariaLabel="Urutkan saldo rekening"
            />
          ) : null}
          <Link
            href="/accounts"
            className="text-sm font-medium text-primary hover:text-primary-hover"
          >
            Kelola
          </Link>
        </div>
      </div>

      {active.length === 0 ? (
        <div className="px-5 py-8 text-center">
          <p className="text-sm text-text-secondary">Belum ada rekening.</p>
          <Link
            href="/accounts"
            className="mt-3 inline-block text-sm font-medium text-primary hover:text-primary-hover"
          >
            Tambah rekening
          </Link>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-3">
            <span className="text-sm font-medium text-text-secondary">
              Total saldo
            </span>
            <span className="text-sm font-semibold text-text">
              {formatRupiah(total)}
            </span>
          </div>
          <PaginatedList pageSize={5} listClassName="divide-y divide-border">
            {sortedAccounts.map((account) => (
              <li
                key={account.id}
                className="flex items-center justify-between gap-4 px-5 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    aria-hidden="true"
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-semibold text-white"
                    style={{ backgroundColor: account.color ?? "var(--color-primary)" }}
                  >
                    {initials(account.name)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-text">
                      {account.name}
                    </p>
                    <p className="truncate text-xs text-text-secondary">
                      {account.institution ?? TYPE_LABELS[account.type]}
                    </p>
                  </div>
                </div>
                <span
                  className={`whitespace-nowrap text-sm font-semibold ${
                    account.balance < 0 ? "text-danger" : "text-text"
                  }`}
                >
                  {formatRupiah(account.balance)}
                </span>
              </li>
            ))}
          </PaginatedList>
        </>
      )}
    </div>
  );
}
