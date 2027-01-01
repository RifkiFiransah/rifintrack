import Link from "next/link";
import { formatRupiah } from "@/lib/money";
import type { AccountView } from "@/services/account.service";

const TYPE_LABELS: Record<AccountView["type"], string> = {
  BANK: "Bank",
  E_WALLET: "E-Wallet",
  CASH: "Tunai",
  OTHER: "Lainnya",
};

export function TransactionAccountBalances({
  accounts,
}: {
  accounts: AccountView[];
}) {
  const active = accounts.filter((account) => !account.isArchived);
  const total = active.reduce((sum, account) => sum + account.balance, 0);

  return (
    <section aria-label="Saldo rekening" className="card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
            Saldo setiap rekening
          </p>
          <p className="mt-1 text-sm font-medium text-text">
            Total {formatRupiah(total)} • {active.length} rekening aktif
          </p>
        </div>
        <Link
          href="/accounts"
          className="text-xs font-medium text-primary hover:text-primary-hover"
        >
          Kelola
        </Link>
      </div>

      {active.length === 0 ? (
        <p className="mt-4 border-t border-border pt-3 text-xs text-text-secondary">
          Belum ada rekening.{" "}
          <Link
            href="/accounts"
            className="font-medium text-primary hover:text-primary-hover"
          >
            Tambah rekening
          </Link>
        </p>
      ) : (
        <ul className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2 xl:grid-cols-3">
          {active.map((account) => (
            <li
              key={account.id}
              className="rounded-xl border border-border bg-surface-muted/40 px-4 py-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-text">
                    {account.name}
                  </p>
                  <p className="truncate text-xs text-text-secondary">
                    {account.institution ?? TYPE_LABELS[account.type]}
                  </p>
                </div>
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 shrink-0 rounded-full"
                  style={{ backgroundColor: account.color ?? "var(--color-primary)" }}
                />
              </div>
              <p
                className={`mt-2 truncate text-sm font-semibold ${
                  account.balance < 0 ? "text-danger" : "text-text"
                }`}
              >
                {formatRupiah(account.balance)}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
