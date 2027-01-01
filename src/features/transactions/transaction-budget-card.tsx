import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { formatPercent, formatRupiah } from "@/lib/money";
import type { BudgetView } from "@/services/budget.service";

function barTone(share: number) {
  if (share > 1) return "bg-danger";
  if (share >= 0.8) return "bg-warning";
  return "bg-success";
}

function statusBadge(share: number) {
  if (share > 1) return <Badge tone="danger">Melebihi anggaran</Badge>;
  if (share >= 0.8) return <Badge tone="warning">Mendekati batas</Badge>;
  return <Badge tone="success">Aman</Badge>;
}

export function TransactionBudgetCard({ budget }: { budget: BudgetView | null }) {
  if (!budget) {
    return (
      <div className="card flex flex-wrap items-center justify-between gap-3 px-5 py-4">
        <p className="text-sm text-text-secondary">
          Anggaran bulan ini belum dibuat.
        </p>
        <Link
          href="/budgets"
          className="text-sm font-medium text-primary hover:text-primary-hover"
        >
          Atur anggaran
        </Link>
      </div>
    );
  }

  const visibleItems = budget.items.filter((item) => item.share < 1);

  return (
    <section aria-label="Ringkasan anggaran bulan ini" className="card p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-text-muted">
            Anggaran bulan ini
          </p>
          <p className="mt-1 text-sm font-medium text-text">{budget.name}</p>
        </div>
        <div className="flex items-center gap-2">
          {statusBadge(budget.share)}
          <Link
            href="/budgets"
            className="text-xs font-medium text-primary hover:text-primary-hover"
          >
            Kelola
          </Link>
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div>
          <p className="text-xs text-text-secondary">Terpakai</p>
          <p className="mt-0.5 text-sm font-semibold text-text">
            {formatRupiah(budget.totalSpent)}
          </p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">Total maksimal</p>
          <p className="mt-0.5 text-sm font-semibold text-text">
            {formatRupiah(budget.totalLimit)}
          </p>
        </div>
        <div>
          <p className="text-xs text-text-secondary">Sisa</p>
          <p
            className={`mt-0.5 text-sm font-semibold ${
              budget.totalRemaining < 0 ? "text-danger" : "text-text"
            }`}
          >
            {formatRupiah(budget.totalRemaining)}
          </p>
        </div>
      </div>

      <div className="mt-3 h-2.5 overflow-hidden rounded-sm bg-surface-muted">
        <div
          className={`h-full rounded-sm ${barTone(budget.share)}`}
          style={{ width: `${Math.min(100, budget.share * 100)}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-text-secondary">
        {formatPercent(budget.share)} terpakai
      </p>

      {budget.items.length === 0 ? (
        <p className="mt-4 border-t border-border pt-3 text-xs text-text-secondary">
          Belum ada limit kategori. Atur limit di menu anggaran.
        </p>
      ) : visibleItems.length === 0 ? (
        <p className="mt-4 border-t border-border pt-3 text-xs text-text-secondary">
          Semua kategori anggaran sudah mencapai 100%.
        </p>
      ) : (
        <ul className="mt-4 space-y-3 border-t border-border pt-3">
          {visibleItems.map((item) => (
            <li key={item.categoryId}>
              <div className="flex items-center justify-between gap-3 text-sm">
                <span className="truncate text-text">{item.categoryName}</span>
                <span className="whitespace-nowrap text-xs text-text-secondary">
                  {formatRupiah(item.spent)} / {formatRupiah(item.limit)}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-sm bg-surface-muted">
                <div
                  className={`h-full rounded-sm ${barTone(item.share)}`}
                  style={{ width: `${Math.min(100, item.share * 100)}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
