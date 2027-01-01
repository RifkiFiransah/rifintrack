"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
import {
  ArrowLeftRight,
  Bell,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  ClipboardList,
  Database,
  FileText,
  Landmark,
  LayoutDashboard,
  Menu,
  PiggyBank,
  Plus,
  Repeat,
  Smartphone,
  Tags,
  Target,
  TrendingDown,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import {
  DEFAULT_EXPENSE_CATEGORIES,
  DEFAULT_INCOME_CATEGORIES,
} from "@/lib/default-categories";

export type DemoDevice = "desktop" | "tablet" | "mobile";
export type DemoPage =
  | "dashboard"
  | "transactions"
  | "accounts"
  | "categories"
  | "budgets"
  | "savings"
  | "recurring"
  | "plan"
  | "notifications"
  | "reports"
  | "about"
  | "more"
  | "backup";

type DemoView = "browse" | "add-transaction" | "add-savings";
type TransactionType = "income" | "expense" | "transfer";
type TrackedTransactionType = "income" | "expense";

type DemoTransaction = {
  id: number;
  title: string;
  category: string;
  account: string;
  type: TransactionType;
  amount: number;
};

type DemoBudget = {
  category: string;
  limit: number;
  spent: number;
};

type DemoAccount = {
  name: string;
  type: string;
  balance: number;
  icon: LucideIcon;
  iconTone: string;
};

type NewTransaction = {
  type: TrackedTransactionType;
  title: string;
  category: string;
  account: string;
  amount: number;
};

const SIDEBAR_ITEMS: { id: DemoPage; label: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "transactions", label: "Transaksi", icon: ArrowLeftRight },
  { id: "accounts", label: "Rekening", icon: Wallet },
  { id: "categories", label: "Kategori", icon: Tags },
  { id: "budgets", label: "Anggaran", icon: Target },
  { id: "savings", label: "Tabungan", icon: PiggyBank },
  { id: "recurring", label: "Transaksi Rutin", icon: Repeat },
  { id: "plan", label: "Rencana", icon: ClipboardList },
  { id: "notifications", label: "Notifikasi", icon: Bell },
  { id: "reports", label: "Laporan", icon: FileText },
  { id: "about", label: "Panduan", icon: BookOpen },
  { id: "more", label: "Lainnya", icon: Menu },
];

const BOTTOM_ITEMS: { id: DemoPage; label: string; icon: LucideIcon }[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "transactions", label: "Transaksi", icon: ArrowLeftRight },
  { id: "budgets", label: "Anggaran", icon: Target },
  { id: "savings", label: "Tabungan", icon: PiggyBank },
  { id: "more", label: "Lainnya", icon: Menu },
];

const MORE_ITEMS: {
  id: DemoPage;
  label: string;
  description: string;
  icon: LucideIcon;
}[] = [
  {
    id: "about",
    label: "Tentang & Panduan",
    description: "Pelajari alur kerja dan langkah penggunaan aplikasi.",
    icon: BookOpen,
  },
  {
    id: "accounts",
    label: "Rekening",
    description: "Kelola rekening bank, dompet digital, dan tunai.",
    icon: Wallet,
  },
  {
    id: "categories",
    label: "Kategori",
    description: "Atur kategori pemasukan dan pengeluaran.",
    icon: Tags,
  },
  {
    id: "recurring",
    label: "Transaksi Rutin",
    description: "Atur tagihan dan pemasukan berulang.",
    icon: Repeat,
  },
  {
    id: "plan",
    label: "Rencana",
    description: "Susun rencana pemasukan dan pengeluaran bulanan.",
    icon: ClipboardList,
  },
  {
    id: "reports",
    label: "Laporan",
    description: "Lihat laporan harian, mingguan, bulanan, dan tahunan.",
    icon: FileText,
  },
  {
    id: "backup",
    label: "Backup Data",
    description: "Unduh atau pulihkan seluruh data keuangan.",
    icon: Database,
  },
];

const PAGE_META: Record<
  DemoPage,
  { eyebrow: string; title: string; action?: "transaction" | "savings" }
> = {
  dashboard: {
    eyebrow: "Dashboard",
    title: "Ringkasan keuangan",
    action: "transaction",
  },
  transactions: {
    eyebrow: "Transaksi",
    title: "Semua transaksi",
    action: "transaction",
  },
  accounts: { eyebrow: "Rekening", title: "Rekening & dompet" },
  categories: { eyebrow: "Kategori", title: "Kategori transaksi" },
  budgets: {
    eyebrow: "Anggaran",
    title: "Anggaran bulan ini",
    action: "transaction",
  },
  savings: {
    eyebrow: "Tabungan",
    title: "Tujuan tabungan",
    action: "savings",
  },
  recurring: { eyebrow: "Transaksi Rutin", title: "Jadwal berulang" },
  plan: { eyebrow: "Rencana", title: "Rencana bulanan" },
  notifications: { eyebrow: "Notifikasi", title: "Pemberitahuan" },
  reports: { eyebrow: "Laporan", title: "Laporan keuangan" },
  about: { eyebrow: "Panduan", title: "Panduan singkat" },
  more: { eyebrow: "Lainnya", title: "Modul lain RiFinTrack" },
  backup: { eyebrow: "Backup", title: "Backup data" },
};

const ACCOUNTS = ["Bank BCA", "Dompet digital", "Tunai"];

const INITIAL_ACCOUNTS: DemoAccount[] = [
  {
    name: "Bank BCA",
    type: "Rekening bank",
    balance: 18_200_000,
    icon: Landmark,
    iconTone: "bg-primary-soft text-primary",
  },
  {
    name: "Dompet digital",
    type: "E-wallet",
    balance: 4_650_000,
    icon: Smartphone,
    iconTone: "bg-success-soft text-success-text",
  },
  {
    name: "Tunai",
    type: "Uang tunai",
    balance: 2_000_000,
    icon: Wallet,
    iconTone: "bg-warning-soft text-warning-text",
  },
];

const INITIAL_BUDGETS: DemoBudget[] = [
  { category: "Makanan", limit: 2_500_000, spent: 1_285_000 },
  { category: "Transportasi", limit: 1_000_000, spent: 200_000 },
  { category: "Hiburan", limit: 600_000, spent: 515_000 },
  { category: "Kosan", limit: 2_500_000, spent: 2_000_000 },
];

const INITIAL_TRANSACTIONS: DemoTransaction[] = [
  {
    id: 1,
    title: "Gaji bulanan",
    category: "Gaji",
    account: "Bank BCA",
    type: "income",
    amount: 8_500_000,
  },
  {
    id: 2,
    title: "Belanja bulanan",
    category: "Makanan",
    account: "Bank BCA",
    type: "expense",
    amount: 1_240_000,
  },
  {
    id: 3,
    title: "Sewa kos",
    category: "Kosan",
    account: "Bank BCA",
    type: "expense",
    amount: 2_000_000,
  },
  {
    id: 4,
    title: "Transfer ke tabungan",
    category: "Transfer",
    account: "Dompet digital",
    type: "transfer",
    amount: 1_500_000,
  },
  {
    id: 5,
    title: "Belanja online",
    category: "Hiburan",
    account: "Dompet digital",
    type: "expense",
    amount: 515_000,
  },
  {
    id: 6,
    title: "Listrik & internet",
    category: "Internet",
    account: "Bank BCA",
    type: "expense",
    amount: 320_000,
  },
  {
    id: 7,
    title: "Bensin & tol",
    category: "Transportasi",
    account: "Tunai",
    type: "expense",
    amount: 200_000,
  },
  {
    id: 8,
    title: "Kopi & camilan",
    category: "Makanan",
    account: "Tunai",
    type: "expense",
    amount: 45_000,
  },
];

const RECURRING_ITEMS = [
  {
    title: "Gaji bulanan",
    meta: "Pemasukan · Bank BCA · Bulanan",
    amount: "+Rp8.500.000",
    tone: "text-success-text",
    due: "Tiap tgl 1",
    icon: TrendingUp,
    iconTone: "bg-success-soft text-success-text",
  },
  {
    title: "Internet rumah",
    meta: "Pengeluaran · Bank BCA · Bulanan",
    amount: "-Rp320.000",
    tone: "text-danger",
    due: "Tiap tgl 10",
    icon: TrendingDown,
    iconTone: "bg-danger-soft text-danger",
  },
  {
    title: "Langganan musik",
    meta: "Pengeluaran · Dompet digital · Bulanan",
    amount: "-Rp54.000",
    tone: "text-danger",
    due: "Tiap tgl 15",
    icon: TrendingDown,
    iconTone: "bg-danger-soft text-danger",
  },
];

const GUIDE_STEPS = [
  {
    title: "Siapkan rekening",
    description:
      "Daftarkan bank, e-wallet, atau tunai beserta saldo awal sesuai kondisi sebenarnya.",
  },
  {
    title: "Catat transaksi",
    description:
      "Isi pemasukan dan pengeluaran; saldo rekening dan anggaran ikut menyesuaikan.",
  },
  {
    title: "Atur anggaran & tabungan",
    description:
      "Tetapkan batas pengeluaran bulanan dan target tabungan yang ingin dicapai.",
  },
  {
    title: "Tinjau laporan",
    description:
      "Lihat arus kas dan pengeluaran per kategori, lalu ekspor bila perlu.",
  },
];

const TRANSACTION_STYLES: Record<
  TransactionType,
  { icon: LucideIcon; iconTone: string; amountTone: string; sign: string }
> = {
  income: {
    icon: TrendingUp,
    iconTone: "bg-success-soft text-success-text",
    amountTone: "text-success-text",
    sign: "+",
  },
  expense: {
    icon: TrendingDown,
    iconTone: "bg-danger-soft text-danger",
    amountTone: "text-danger",
    sign: "-",
  },
  transfer: {
    icon: PiggyBank,
    iconTone: "bg-primary-soft text-primary",
    amountTone: "text-text-secondary",
    sign: "-",
  },
};

const MONTHS = ["Jul", "Agu", "Sep", "Okt", "Nov", "Des"];

const TOTAL_FILTERS: { id: "all" | TrackedTransactionType; label: string }[] = [
  { id: "all", label: "Semua" },
  { id: "income", label: "Pemasukan" },
  { id: "expense", label: "Pengeluaran" },
];

const QUICK_SAVINGS = [
  { label: "Rp100 rb", value: 100_000 },
  { label: "Rp500 rb", value: 500_000 },
  { label: "Rp1 jt", value: 1_000_000 },
  { label: "Rp2 jt", value: 2_000_000 },
];

const EXPORT_FORMATS = [
  { label: "CSV", extension: "csv" },
  { label: "Excel", extension: "xlsx" },
  { label: "PDF", extension: "pdf" },
];

function formatRupiah(value: number) {
  const absolute =
    "Rp" + new Intl.NumberFormat("id-ID").format(Math.abs(Math.round(value)));
  return value < 0 ? `-${absolute}` : absolute;
}

function budgetStatus(spent: number, limit: number) {
  const percent = Math.round((spent / limit) * 100);

  if (percent >= 100) {
    return {
      percent,
      label: "Melewati batas",
      text: "text-danger",
      bar: "bg-danger",
      badge: "bg-danger-soft text-danger",
    };
  }

  if (percent >= 85) {
    return {
      percent,
      label: "Hampir habis",
      text: "text-warning-text",
      bar: "bg-warning",
      badge: "bg-warning-soft text-warning-text",
    };
  }

  return {
    percent,
    label: "Aman",
    text: "text-text",
    bar: "bg-primary",
    badge: "bg-success-soft text-success-text",
  };
}

function TransactionList({
  items,
  emptyMessage,
}: {
  items: DemoTransaction[];
  emptyMessage: string;
}) {
  if (items.length === 0) {
    return (
      <p className="px-1 py-4 text-center text-[10px] text-text-muted">
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-border">
      {items.map((item) => {
        const style = TRANSACTION_STYLES[item.type];
        const Icon = style.icon;
        return (
          <li
            key={item.id}
            className="flex items-center justify-between gap-2 py-2 first:pt-1.5 last:pb-0"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg ${style.iconTone}`}
              >
                <Icon
                  className="h-3 w-3"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0">
                <p className="truncate text-[11px] font-medium text-text">
                  {item.title}
                </p>
                <p className="truncate text-[9px] text-text-muted">
                  {item.category} · {item.account}
                </p>
              </div>
            </div>
            <span
              className={`shrink-0 text-[10px] font-semibold tabular-nums ${style.amountTone}`}
            >
              {style.sign}
              {formatRupiah(item.amount)}
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function DemoApp({
  device,
  page,
  onPageChange,
}: {
  device: DemoDevice;
  page: DemoPage;
  onPageChange: (page: DemoPage) => void;
}) {
  const isMobile = device === "mobile";
  const isDesktop = device === "desktop";

  const [view, setView] = useState<DemoView>("browse");
  const [accounts, setAccounts] = useState<DemoAccount[]>(INITIAL_ACCOUNTS);
  const [income, setIncome] = useState(8_500_000);
  const [expense, setExpense] = useState(4_320_000);
  const [savings, setSavings] = useState(9_500_000);
  const [budgets, setBudgets] = useState<DemoBudget[]>(INITIAL_BUDGETS);
  const [transactions, setTransactions] =
    useState<DemoTransaction[]>(INITIAL_TRANSACTIONS);
  const [filter, setFilter] = useState<"all" | TrackedTransactionType>("all");
  const [toast, setToast] = useState<string | null>(null);

  const balance = accounts.reduce((sum, account) => sum + account.balance, 0);

  useEffect(() => {
    if (!toast) return;
    const timeout = setTimeout(() => setToast(null), 2400);
    return () => clearTimeout(timeout);
  }, [toast]);

  function goPage(next: DemoPage) {
    setView("browse");
    onPageChange(next);
  }

  function handleAddTransaction(input: NewTransaction) {
    setTransactions((previous) => [{ id: Date.now(), ...input }, ...previous]);
    setAccounts((previous) =>
      previous.map((account) =>
        account.name === input.account
          ? {
              ...account,
              balance:
                account.balance +
                (input.type === "income" ? input.amount : -input.amount),
            }
          : account,
      ),
    );

    if (input.type === "income") {
      setIncome((previous) => previous + input.amount);
    } else {
      setExpense((previous) => previous + input.amount);
      setBudgets((previous) =>
        previous.map((budget) =>
          budget.category === input.category
            ? { ...budget, spent: budget.spent + input.amount }
            : budget,
        ),
      );
    }

    setView("browse");
    onPageChange("transactions");
    setToast(
      input.type === "income"
        ? "Pemasukan berhasil dicatat"
        : "Pengeluaran berhasil dicatat",
    );
  }

  function handleAddSavings(amount: number, accountName: string): string | null {
    if (amount <= 0) return "Nominal harus lebih dari 0.";

    const source = accounts.find((account) => account.name === accountName);
    if (!source || amount > source.balance) {
      return "Saldo rekening tidak cukup untuk disisihkan.";
    }

    setAccounts((previous) =>
      previous.map((account) =>
        account.name === accountName
          ? { ...account, balance: account.balance - amount }
          : account,
      ),
    );
    setSavings((previous) => previous + amount);
    setTransactions((previous) => [
      {
        id: Date.now(),
        title: "Setor ke tabungan",
        category: "Transfer",
        account: accountName,
        type: "transfer",
        amount,
      },
      ...previous,
    ]);
    setView("browse");
    setToast("Dana dipindahkan ke tabungan");
    return null;
  }

  const meta = PAGE_META[page];

  const stats = [
    {
      label: "Total saldo",
      value: formatRupiah(balance),
      hint: `${accounts.length} rekening aktif`,
      icon: Wallet,
      valueTone: balance < 0 ? "text-danger" : "text-text",
      iconTone: "bg-primary-soft text-primary",
    },
    {
      label: "Pemasukan",
      value: `+${formatRupiah(income)}`,
      hint: "Bulan ini",
      icon: TrendingUp,
      valueTone: "text-success-text",
      iconTone: "bg-success-soft text-success-text",
    },
    {
      label: "Pengeluaran",
      value: `-${formatRupiah(expense)}`,
      hint: "Bulan ini",
      icon: TrendingDown,
      valueTone: "text-danger",
      iconTone: "bg-danger-soft text-danger",
    },
    {
      label: "Tabungan",
      value: formatRupiah(savings),
      hint: "Total terkumpul",
      icon: PiggyBank,
      valueTone: "text-text",
      iconTone: "bg-primary-soft text-primary",
    },
  ];

  const filteredTransactions = transactions.filter((transaction) =>
    filter === "all" ? true : transaction.type === filter,
  );

  const totalBudgetLimit = budgets.reduce((sum, budget) => sum + budget.limit, 0);
  const totalBudgetSpent = budgets.reduce((sum, budget) => sum + budget.spent, 0);
  const totalBudgetPercent = budgetStatus(totalBudgetSpent, totalBudgetLimit);

  const savingsTarget = 15_000_000;
  const savingsPercent = Math.min(100, Math.round((savings / savingsTarget) * 100));
  const savingsRemaining = Math.max(0, savingsTarget - savings);
  const savingsHistory = transactions.filter(
    (transaction) => transaction.type === "transfer",
  );

  function renderDashboard() {
    const previewBudgets = budgets.slice(0, 3);
    const recentTransactions = transactions.slice(0, isMobile ? 2 : 4);

    return (
      <>
        <div className="mt-2.5 grid grid-cols-2 gap-2">
          {stats.map(
            ({ label, value, hint, icon: Icon, valueTone, iconTone }) => (
              <div
                key={label}
                className="rounded-xl border border-border bg-surface p-2.5"
              >
                <div className="flex items-center gap-1.5 text-[10px] font-medium text-text-muted">
                  <span
                    className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md ${iconTone}`}
                  >
                    <Icon
                      className="h-3 w-3"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </span>
                  <span className="truncate">{label}</span>
                </div>
                <p
                  className={`mt-2 truncate font-bold tabular-nums ${valueTone} ${
                    isMobile ? "text-xs" : "text-sm"
                  }`}
                >
                  {value}
                </p>
                {!isMobile ? (
                  <p className="mt-0.5 truncate text-[10px] text-text-muted">
                    {hint}
                  </p>
                ) : null}
              </div>
            ),
          )}
        </div>

        <div
          className={`mt-2.5 grid gap-2.5 ${
            isDesktop ? "grid-cols-[1.25fr_1fr]" : "grid-cols-1"
          }`}
        >
          <div className="rounded-xl border border-border bg-surface p-2.5">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="text-[11px] font-semibold text-text">Arus kas</p>
                <p className="text-[10px] text-text-muted">6 bulan terakhir</p>
              </div>
              <div className="flex items-center gap-2 text-[9px] text-text-muted">
                <span className="inline-flex items-center gap-1">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-success"
                  />
                  Masuk
                </span>
                <span className="inline-flex items-center gap-1">
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-danger"
                  />
                  Keluar
                </span>
              </div>
            </div>
            <svg
              viewBox="0 0 220 80"
              className={`mt-2 w-full ${isMobile ? "h-16" : "h-24"}`}
              role="img"
              aria-label="Grafik arus kas demo"
            >
              {[22, 46, 70].map((y) => (
                <line
                  key={y}
                  x1="0"
                  x2="220"
                  y1={y}
                  y2={y}
                  className="stroke-border"
                  strokeDasharray="3 5"
                />
              ))}
              <polyline
                points="4,56 46,48 87,52 129,30 171,38 216,18"
                fill="none"
                stroke="var(--color-success)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <polyline
                points="4,66 46,62 87,52 129,60 171,50 216,54"
                fill="none"
                stroke="var(--color-danger)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            <div className="mt-1 flex justify-between text-[9px] text-text-muted">
              {MONTHS.map((month) => (
                <span key={month}>{month}</span>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-surface p-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[11px] font-semibold text-text">Anggaran</p>
              <button
                type="button"
                onClick={() => goPage("budgets")}
                className="rounded text-[10px] font-medium text-primary transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                Lihat
              </button>
            </div>
            <ul className="mt-2 space-y-2.5">
              {previewBudgets.map((budget) => {
                const status = budgetStatus(budget.spent, budget.limit);
                return (
                  <li key={budget.category}>
                    <div className="flex items-center justify-between gap-2 text-[10px]">
                      <span className="truncate text-text-secondary">
                        {budget.category}
                      </span>
                      <span
                        className={`font-semibold tabular-nums ${status.text}`}
                      >
                        {status.percent}%
                      </span>
                    </div>
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                      <div
                        className={`h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${status.bar}`}
                        style={{ width: `${Math.min(100, status.percent)}%` }}
                      />
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        <div className="mt-2.5 rounded-xl border border-border bg-surface p-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold text-text">
              Transaksi terbaru
            </p>
            <button
              type="button"
              onClick={() => goPage("transactions")}
              className="rounded text-[10px] font-medium text-primary transition-colors hover:text-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
            >
              Lihat semua
            </button>
          </div>
          <div className="mt-1">
            <TransactionList
              items={recentTransactions}
              emptyMessage="Belum ada transaksi."
            />
          </div>
        </div>
      </>
    );
  }

  function renderTransactions() {
    return (
      <>
        <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
          <div
            role="group"
            aria-label="Filter jenis transaksi"
            className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-surface-muted p-0.5"
          >
            {TOTAL_FILTERS.map(({ id, label }) => {
              const active = filter === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setFilter(id)}
                  className={`rounded-md px-2 py-1 text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                    active
                      ? "bg-surface text-primary shadow-sm"
                      : "text-text-muted hover:text-text"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <span className="text-[10px] text-text-muted">
            {filteredTransactions.length} transaksi
          </span>
        </div>

        <div className="mt-2.5 rounded-xl border border-border bg-surface p-2.5">
          <div className="max-h-64 overflow-y-auto pr-0.5">
            <TransactionList
              items={filteredTransactions}
              emptyMessage="Belum ada transaksi untuk filter ini."
            />
          </div>
        </div>
      </>
    );
  }

  function renderAccounts() {
    return (
      <>
        <div className="mt-2.5 rounded-xl border border-border bg-surface p-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[10px] font-medium text-text-muted">
              Total saldo
            </p>
            <span className="text-[9px] text-text-muted">
              {accounts.length} rekening aktif
            </span>
          </div>
          <p className="mt-1 text-base font-bold tabular-nums text-text">
            {formatRupiah(balance)}
          </p>
        </div>

        <ul className="mt-2.5 space-y-2">
          {accounts.map((account) => {
            const Icon = account.icon;
            return (
              <li
                key={account.name}
                className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface p-2.5"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${account.iconTone}`}
                  >
                    <Icon
                      className="h-4 w-4"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold text-text">
                      {account.name}
                    </p>
                    <p className="truncate text-[9px] text-text-muted">
                      {account.type}
                    </p>
                  </div>
                </div>
                <span
                  className={`shrink-0 text-[11px] font-semibold tabular-nums ${
                    account.balance < 0 ? "text-danger" : "text-text"
                  }`}
                >
                  {formatRupiah(account.balance)}
                </span>
              </li>
            );
          })}
        </ul>
      </>
    );
  }

  function renderCategories() {
    const groups = [
      {
        label: "Pengeluaran",
        dot: "bg-danger",
        items: DEFAULT_EXPENSE_CATEGORIES,
      },
      {
        label: "Pemasukan",
        dot: "bg-success",
        items: DEFAULT_INCOME_CATEGORIES,
      },
    ];

    return (
      <>
        {groups.map((group) => (
          <div
            key={group.label}
            className="mt-2.5 rounded-xl border border-border bg-surface p-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-text">
                <span
                  aria-hidden="true"
                  className={`h-1.5 w-1.5 rounded-full ${group.dot}`}
                />
                {group.label}
              </p>
              <span className="text-[9px] text-text-muted">
                {group.items.length} kategori
              </span>
            </div>
            <ul className="mt-2 flex flex-wrap gap-1.5">
              {group.items.map((item) => (
                <li
                  key={item}
                  className="rounded-md border border-border bg-surface-muted px-2 py-1 text-[10px] font-medium text-text-secondary"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </>
    );
  }

  function renderBudgets() {
    return (
      <>
        <div className="mt-2.5 rounded-xl border border-border bg-surface p-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold text-text">
              Total anggaran
            </p>
            <span className="text-[9px] text-text-muted">Desember 2026</span>
          </div>
          <p className="mt-1 text-xs font-bold tabular-nums text-text">
            {formatRupiah(totalBudgetSpent)}{" "}
            <span className="text-[10px] font-medium text-text-muted">
              dari {formatRupiah(totalBudgetLimit)}
            </span>
          </p>
          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-surface-muted">
            <div
              className={`h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${totalBudgetPercent.bar}`}
              style={{ width: `${Math.min(100, totalBudgetPercent.percent)}%` }}
            />
          </div>
        </div>

        <ul className="mt-2.5 space-y-2">
          {budgets.map((budget) => {
            const status = budgetStatus(budget.spent, budget.limit);
            return (
              <li
                key={budget.category}
                className="rounded-xl border border-border bg-surface p-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-[11px] font-semibold text-text">
                      {budget.category}
                    </p>
                    <p className="mt-0.5 text-[9px] tabular-nums text-text-muted">
                      {formatRupiah(budget.spent)} dari{" "}
                      {formatRupiah(budget.limit)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-md px-1.5 py-0.5 text-[9px] font-semibold ${status.badge}`}
                  >
                    {status.label}
                  </span>
                </div>
                <div className="mt-2 flex items-center gap-2">
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-muted">
                    <div
                      className={`h-full rounded-full transition-[width] duration-300 motion-reduce:transition-none ${status.bar}`}
                      style={{ width: `${Math.min(100, status.percent)}%` }}
                    />
                  </div>
                  <span
                    className={`w-8 text-right text-[10px] font-semibold tabular-nums ${status.text}`}
                  >
                    {status.percent}%
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      </>
    );
  }

  function renderSavings() {
    return (
      <>
        <div className="mt-2.5 rounded-xl border border-border bg-surface p-2.5">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-[10px] font-medium text-text-muted">
                Total tabungan
              </p>
              <p className="mt-1 text-base font-bold tabular-nums text-text">
                {formatRupiah(savings)}
              </p>
            </div>
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <PiggyBank
                className="h-4 w-4"
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between gap-2 text-[10px]">
            <span className="text-text-secondary">Target dana darurat</span>
            <span className="font-semibold tabular-nums text-text">
              {savingsPercent}%
            </span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-muted">
            <div
              className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${savingsPercent}%` }}
            />
          </div>
          <p className="mt-1.5 text-[9px] tabular-nums text-text-muted">
            {savingsRemaining > 0
              ? `Kurang ${formatRupiah(savingsRemaining)} lagi menuju ${formatRupiah(savingsTarget)}`
              : `Target ${formatRupiah(savingsTarget)} tercapai`}
          </p>
        </div>

        <div className="mt-2.5 rounded-xl border border-border bg-surface p-2.5">
          <p className="px-0.5 text-[11px] font-semibold text-text">
            Riwayat setoran
          </p>
          <div className="mt-1 max-h-40 overflow-y-auto pr-0.5">
            <TransactionList
              items={savingsHistory.slice(0, 4)}
              emptyMessage="Belum ada setoran ke tabungan."
            />
          </div>
        </div>
      </>
    );
  }

  function renderRecurring() {
    return (
      <ul className="mt-2.5 space-y-2">
        {RECURRING_ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <li
              key={item.title}
              className="flex items-center justify-between gap-2 rounded-xl border border-border bg-surface p-2.5"
            >
              <div className="flex min-w-0 items-center gap-2">
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${item.iconTone}`}
                >
                  <Icon
                    className="h-4 w-4"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </span>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-semibold text-text">
                    {item.title}
                  </p>
                  <p className="truncate text-[9px] text-text-muted">
                    {item.meta}
                  </p>
                </div>
              </div>
              <div className="shrink-0 text-right">
                <p
                  className={`text-[10px] font-semibold tabular-nums ${item.tone}`}
                >
                  {item.amount}
                </p>
                <p className="text-[9px] text-text-muted">{item.due}</p>
              </div>
            </li>
          );
        })}
      </ul>
    );
  }

  function renderPlan() {
    const plannedExpense = totalBudgetLimit;
    const remaining = income - plannedExpense;

    return (
      <>
        <div className="mt-2.5 rounded-xl border border-border bg-surface p-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] font-semibold text-text">
              Rencana Desember
            </p>
            <span className="text-[9px] text-text-muted">Bulanan</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <div className="rounded-lg border border-border bg-surface-muted/60 p-2">
              <p className="text-[9px] text-text-muted">Rencana pemasukan</p>
              <p className="mt-0.5 truncate text-[11px] font-bold tabular-nums text-success-text">
                +{formatRupiah(income)}
              </p>
            </div>
            <div className="rounded-lg border border-border bg-surface-muted/60 p-2">
              <p className="text-[9px] text-text-muted">Rencana pengeluaran</p>
              <p className="mt-0.5 truncate text-[11px] font-bold tabular-nums text-danger">
                -{formatRupiah(plannedExpense)}
              </p>
            </div>
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-primary-soft px-2.5 py-1.5">
            <span className="text-[10px] font-medium text-primary">
              Sisa rencana
            </span>
            <span
              className={`text-[11px] font-bold tabular-nums ${
                remaining >= 0 ? "text-primary" : "text-danger"
              }`}
            >
              {formatRupiah(remaining)}
            </span>
          </div>
        </div>

        <div className="mt-2.5 rounded-xl border border-border bg-surface p-2.5">
          <p className="text-[11px] font-semibold text-text">
            Rencana pengeluaran
          </p>
          <ul className="mt-1.5 divide-y divide-border">
            {budgets.map((budget) => (
              <li
                key={budget.category}
                className="flex items-center justify-between gap-2 py-1.5 text-[10px] first:pt-0 last:pb-0"
              >
                <span className="truncate text-text-secondary">
                  {budget.category}
                </span>
                <span className="shrink-0 font-semibold tabular-nums text-text">
                  {formatRupiah(budget.limit)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </>
    );
  }

  function renderNotifications() {
    const entertainment = budgets.find((budget) => budget.category === "Hiburan");
    const entertainmentStatus = entertainment
      ? budgetStatus(entertainment.spent, entertainment.limit)
      : null;

    const notifications = [
      {
        title:
          entertainmentStatus && entertainmentStatus.percent >= 100
            ? "Anggaran Hiburan melewati batas"
            : "Anggaran Hiburan hampir habis",
        body: entertainmentStatus
          ? `Terpakai ${entertainmentStatus.percent}% dari batas bulan ini.`
          : "Periksa batas anggaran bulan ini.",
        icon: Target,
        iconTone: "bg-warning-soft text-warning-text",
      },
      {
        title: "Transaksi rutin jatuh tempo",
        body: "Internet rumah Rp320.000 jatuh tempo tanggal 10.",
        icon: Repeat,
        iconTone: "bg-primary-soft text-primary",
      },
      {
        title: "Selamat datang di demo",
        body: "Coba catat transaksi dan lihat saldo berubah.",
        icon: CircleCheck,
        iconTone: "bg-success-soft text-success-text",
      },
    ];

    return (
      <ul className="mt-2.5 space-y-2">
        {notifications.map(({ title, body, icon: Icon, iconTone }) => (
          <li
            key={title}
            className="flex items-start gap-2 rounded-xl border border-border bg-surface p-2.5"
          >
            <span
              className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${iconTone}`}
            >
              <Icon
                className="h-3.5 w-3.5"
                strokeWidth={1.8}
                aria-hidden="true"
              />
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-text">{title}</p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-text-secondary">
                {body}
              </p>
            </div>
          </li>
        ))}
      </ul>
    );
  }

  function renderReports() {
    const net = income - expense;
    const expenseByCategory = transactions
      .filter((transaction) => transaction.type === "expense")
      .reduce<Record<string, number>>((result, transaction) => {
        result[transaction.category] =
          (result[transaction.category] ?? 0) + transaction.amount;
        return result;
      }, {});
    const topCategories = Object.entries(expenseByCategory)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
    const maxAmount = topCategories[0]?.[1] ?? 1;

    return (
      <>
        <div className="mt-2.5 grid grid-cols-3 gap-2">
          <div className="rounded-xl border border-border bg-surface p-2">
            <p className="text-[9px] text-text-muted">Pemasukan</p>
            <p className="mt-1 truncate text-[10px] font-bold tabular-nums text-success-text">
              +{formatRupiah(income)}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-2">
            <p className="text-[9px] text-text-muted">Pengeluaran</p>
            <p className="mt-1 truncate text-[10px] font-bold tabular-nums text-danger">
              -{formatRupiah(expense)}
            </p>
          </div>
          <div className="rounded-xl border border-border bg-surface p-2">
            <p className="text-[9px] text-text-muted">Selisih</p>
            <p
              className={`mt-1 truncate text-[10px] font-bold tabular-nums ${
                net >= 0 ? "text-success-text" : "text-danger"
              }`}
            >
              {formatRupiah(net)}
            </p>
          </div>
        </div>

        <div className="mt-2.5 rounded-xl border border-border bg-surface p-2.5">
          <p className="text-[11px] font-semibold text-text">
            Pengeluaran per kategori
          </p>
          <ul className="mt-2 space-y-2">
            {topCategories.map(([category, amount]) => (
              <li key={category}>
                <div className="flex items-center justify-between gap-2 text-[10px]">
                  <span className="truncate text-text-secondary">
                    {category}
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums text-text">
                    {formatRupiah(amount)}
                  </span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-surface-muted">
                  <div
                    className="h-full rounded-full bg-primary transition-[width] duration-300 motion-reduce:transition-none"
                    style={{
                      width: `${Math.max(6, Math.round((amount / maxAmount) * 100))}%`,
                    }}
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-2.5 rounded-xl border border-border bg-surface p-2.5">
          <p className="text-[11px] font-semibold text-text">
            Ekspor laporan
          </p>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {EXPORT_FORMATS.map((format) => (
              <button
                key={format.extension}
                type="button"
                onClick={() =>
                  setToast(`Ekspor demo: laporan.${format.extension}`)
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 py-1.5 text-[10px] font-semibold text-text-secondary transition-colors hover:border-border-strong hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <FileText
                  className="h-3.5 w-3.5 text-primary"
                  aria-hidden="true"
                />
                {format.label}
              </button>
            ))}
          </div>
        </div>
      </>
    );
  }

  function renderAbout() {
    return (
      <ol className="mt-2.5 space-y-2">
        {GUIDE_STEPS.map((step, index) => (
          <li
            key={step.title}
            className="flex items-start gap-2 rounded-xl border border-border bg-surface p-2.5"
          >
            <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-[10px] font-bold text-primary">
              {index + 1}
            </span>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold text-text">
                {step.title}
              </p>
              <p className="mt-0.5 text-[10px] leading-relaxed text-text-secondary">
                {step.description}
              </p>
            </div>
          </li>
        ))}
      </ol>
    );
  }

  function renderMore() {
    return (
      <ul className="mt-2.5 divide-y divide-border overflow-hidden rounded-xl border border-border bg-surface">
        {MORE_ITEMS.map(({ id, label, description, icon: Icon }) => (
          <li key={id}>
            <button
              type="button"
              onClick={() => goPage(id)}
              className="flex w-full items-center gap-2 px-2.5 py-2 text-left transition-colors hover:bg-surface-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary/40"
            >
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Icon
                  className="h-4 w-4"
                  strokeWidth={1.75}
                  aria-hidden="true"
                />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-[11px] font-semibold text-text">
                  {label}
                </span>
                <span className="block text-[9px] leading-snug text-text-muted">
                  {description}
                </span>
              </span>
              <ChevronRight
                className="h-3.5 w-3.5 shrink-0 text-text-muted"
                aria-hidden="true"
              />
            </button>
          </li>
        ))}
      </ul>
    );
  }

  function renderBackup() {
    return (
      <div className="mt-2.5 rounded-xl border border-border bg-surface p-3">
        <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Database className="h-4 w-4" strokeWidth={1.8} aria-hidden="true" />
        </span>
        <p className="mt-2 text-[11px] font-semibold text-text">
          Cadangkan data keuanganmu
        </p>
        <p className="mt-1 text-[10px] leading-relaxed text-text-secondary">
          Di aplikasi asli, seluruh data diunduh ke satu file JSON dan bisa
          dipulihkan di perangkat lain.
        </p>
        <button
          type="button"
          onClick={() =>
            setToast("Backup demo siap: rifintrack-backup.json")
          }
          className="mt-2.5 inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-[11px] font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Database className="h-3.5 w-3.5" aria-hidden="true" />
          Unduh backup (.json)
        </button>
      </div>
    );
  }

  const headerAction =
    view === "browse" && meta.action ? (
      <button
        type="button"
        onClick={() =>
          setView(
            meta.action === "savings" ? "add-savings" : "add-transaction",
          )
        }
        className="inline-flex h-8 shrink-0 items-center gap-1 rounded-lg bg-brand px-2.5 text-[10px] font-semibold text-white shadow-brand transition hover:opacity-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background"
      >
        <Plus className="h-3 w-3" strokeWidth={2.2} aria-hidden="true" />
        {meta.action === "savings"
          ? isMobile
            ? "Sisihkan"
            : "Sisihkan dana"
          : isMobile
            ? "Catat"
            : "Catat transaksi"}
      </button>
    ) : null;

  return (
    <div
      className={`relative flex w-full bg-background ${
        isMobile ? "min-h-[27rem]" : "h-full min-h-0"
      } ${isMobile ? "flex-col" : "flex-row"}`}
    >
      {toast ? (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute left-1/2 top-2 z-20 flex max-w-[90%] -translate-x-1/2 items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-[10px] font-semibold text-text shadow-md"
        >
          <CircleCheck
            className="h-3.5 w-3.5 shrink-0 text-success"
            aria-hidden="true"
          />
          <span className="truncate">{toast}</span>
        </div>
      ) : null}

      {!isMobile ? (
        <aside
          className={`flex shrink-0 flex-col border-r border-border bg-surface ${
            isDesktop ? "w-36" : "w-32"
          }`}
        >
          <div className="flex items-center gap-2 border-b border-border px-2 py-2.5">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand text-white shadow-brand">
              <Wallet className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-[11px] font-semibold tracking-tight text-text">
                RiFinTrack
              </span>
              <span className="block truncate text-[7px] font-medium uppercase tracking-[0.16em] text-text-muted">
                Personal finance
              </span>
            </span>
          </div>

          <nav
            aria-label="Navigasi demo"
            className="demo-scroll min-h-0 flex-1 overflow-y-auto px-1.5 py-2"
          >
            <p className="px-1.5 pb-1.5 text-[8px] font-semibold uppercase tracking-[0.18em] text-text-muted">
              Menu
            </p>
            <ul className="space-y-0.5">
              {SIDEBAR_ITEMS.map(({ id, label, icon: Icon }) => {
                const active = page === id;
                return (
                  <li key={id}>
                    <button
                      type="button"
                      aria-current={active ? "page" : undefined}
                      onClick={() => goPage(id)}
                      className={`flex w-full items-center gap-1.5 rounded-lg px-1.5 py-1.5 text-left text-[10px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                        active
                          ? "bg-brand text-white shadow-brand"
                          : "text-text-secondary hover:bg-surface-muted hover:text-text"
                      }`}
                    >
                      <Icon
                        className={`h-3.5 w-3.5 shrink-0 ${
                          active ? "text-white" : "text-text-muted"
                        }`}
                        strokeWidth={1.8}
                        aria-hidden="true"
                      />
                      <span className="truncate">{label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="border-t border-border px-1.5 py-2">
            <div className="flex items-center gap-1.5 rounded-lg bg-surface-muted px-2 py-1.5">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-success shadow-[0_0_0_3px_var(--color-success-soft)]"
              />
              <span className="truncate text-[9px] font-medium text-text-secondary">
                Keuangan pribadi
              </span>
            </div>
          </div>
        </aside>
      ) : null}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div
          className={`flex-1 p-3 ${
            !isMobile
              ? "demo-scroll min-h-0 overflow-y-auto overscroll-contain"
              : ""
          }`}
        >
          {view === "add-transaction" ? (
            <TransactionForm
              onCancel={() => setView("browse")}
              onSubmit={handleAddTransaction}
            />
          ) : view === "add-savings" ? (
            <SavingsForm
              balance={balance}
              accounts={accounts.map(({ name, balance: accountBalance }) => ({
                name,
                balance: accountBalance,
              }))}
              onCancel={() => setView("browse")}
              onSubmit={handleAddSavings}
            />
          ) : (
            <>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.14em] text-primary">
                    {meta.eyebrow}
                  </p>
                  <p className="truncate text-sm font-bold tracking-tight text-text">
                    {meta.title}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Notifikasi"
                    onClick={() => goPage("notifications")}
                    className={`relative inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface transition-colors hover:border-border-strong hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                      page === "notifications"
                        ? "text-primary"
                        : "text-text-secondary"
                    }`}
                  >
                    <Bell
                      className="h-3.5 w-3.5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    <span className="absolute -right-0.5 -top-0.5 inline-flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-danger px-0.5 text-[8px] font-semibold leading-none text-white">
                      3
                    </span>
                  </button>
                  {headerAction}
                </div>
              </div>

              {page === "dashboard"
                ? renderDashboard()
                : page === "transactions"
                  ? renderTransactions()
                  : page === "accounts"
                    ? renderAccounts()
                    : page === "categories"
                      ? renderCategories()
                      : page === "budgets"
                        ? renderBudgets()
                        : page === "savings"
                          ? renderSavings()
                          : page === "recurring"
                            ? renderRecurring()
                            : page === "plan"
                              ? renderPlan()
                              : page === "notifications"
                                ? renderNotifications()
                                : page === "reports"
                                  ? renderReports()
                                  : page === "about"
                                    ? renderAbout()
                                    : page === "more"
                                      ? renderMore()
                                      : renderBackup()}
            </>
          )}
        </div>

        {isMobile ? (
          <nav
            aria-label="Navigasi bawah"
            className="flex items-stretch justify-around border-t border-border bg-surface px-1 py-1.5"
          >
            {BOTTOM_ITEMS.map(({ id, label, icon: Icon }) => {
              const active = page === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-current={active ? "page" : undefined}
                  onClick={() => goPage(id)}
                  className={`flex flex-1 flex-col items-center gap-0.5 rounded-lg py-1 text-[9px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                    active ? "text-primary" : "text-text-secondary"
                  }`}
                >
                  <span
                    className={`inline-flex h-6 w-7 items-center justify-center rounded-lg transition-colors ${
                      active ? "bg-primary-soft text-primary" : "text-text-muted"
                    }`}
                  >
                    <Icon
                      className="h-3.5 w-3.5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                  </span>
                  {label}
                </button>
              );
            })}
          </nav>
        ) : null}
      </div>
    </div>
  );
}

function FormBackButton({ onCancel }: { onCancel: () => void }) {
  return (
    <button
      type="button"
      onClick={onCancel}
      className="inline-flex items-center gap-1 rounded text-[10px] font-semibold text-text-secondary transition-colors hover:text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
    >
      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
      Kembali
    </button>
  );
}

function TransactionForm({
  onCancel,
  onSubmit,
}: {
  onCancel: () => void;
  onSubmit: (input: NewTransaction) => void;
}) {
  const baseId = useId();
  const [type, setType] = useState<TrackedTransactionType>("expense");
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<string>(
    DEFAULT_EXPENSE_CATEGORIES[0],
  );
  const [account, setAccount] = useState(ACCOUNTS[0]);
  const [error, setError] = useState<string | null>(null);

  const categories =
    type === "expense"
      ? DEFAULT_EXPENSE_CATEGORIES
      : DEFAULT_INCOME_CATEGORIES;
  const numericAmount = Number(amount || "0");

  function selectType(nextType: TrackedTransactionType) {
    setType(nextType);
    setCategory(
      nextType === "expense"
        ? DEFAULT_EXPENSE_CATEGORIES[0]
        : DEFAULT_INCOME_CATEGORIES[0],
    );
    setError(null);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!title.trim()) {
      setError("Deskripsi transaksi belum diisi.");
      return;
    }

    if (numericAmount <= 0) {
      setError("Nominal harus lebih dari 0.");
      return;
    }

    onSubmit({
      type,
      title: title.trim(),
      category,
      account,
      amount: numericAmount,
    });
  }

  const disabled = !title.trim() || numericAmount <= 0;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <FormBackButton onCancel={onCancel} />
        <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-text-muted">
          Demo
        </span>
      </div>
      <p className="mt-2 text-sm font-bold tracking-tight text-text">
        Catat transaksi
      </p>

      <form onSubmit={handleSubmit} className="mt-2.5 space-y-2">
        <div
          role="group"
          aria-label="Jenis transaksi"
          className="grid grid-cols-2 gap-1 rounded-xl border border-border bg-surface-muted p-1"
        >
          <button
            type="button"
            aria-pressed={type === "expense"}
            onClick={() => selectType("expense")}
            className={`inline-flex h-7 items-center justify-center gap-1 rounded-lg text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
              type === "expense"
                ? "bg-surface text-danger shadow-sm"
                : "text-text-muted hover:text-text"
            }`}
          >
            <TrendingDown className="h-3 w-3" aria-hidden="true" />
            Pengeluaran
          </button>
          <button
            type="button"
            aria-pressed={type === "income"}
            onClick={() => selectType("income")}
            className={`inline-flex h-7 items-center justify-center gap-1 rounded-lg text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
              type === "income"
                ? "bg-surface text-success-text shadow-sm"
                : "text-text-muted hover:text-text"
            }`}
          >
            <TrendingUp className="h-3 w-3" aria-hidden="true" />
            Pemasukan
          </button>
        </div>

        <div>
          <label
            htmlFor={`${baseId}-title`}
            className="block text-[10px] font-medium text-text-secondary"
          >
            Deskripsi
          </label>
          <input
            id={`${baseId}-title`}
            value={title}
            onChange={(event) => {
              setTitle(event.target.value);
              setError(null);
            }}
            maxLength={40}
            placeholder="Contoh: Kopi pagi"
            className="mt-0.5 h-8 w-full rounded-lg border border-border bg-surface px-2 text-[11px] text-text placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          />
        </div>

        <div>
          <label
            htmlFor={`${baseId}-amount`}
            className="block text-[10px] font-medium text-text-secondary"
          >
            Nominal
          </label>
          <div className="relative mt-0.5">
            <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[11px] font-medium text-text-muted">
              Rp
            </span>
            <input
              id={`${baseId}-amount`}
              inputMode="numeric"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value.replace(/\D/g, "").slice(0, 10));
                setError(null);
              }}
              placeholder="0"
              className="h-8 w-full rounded-lg border border-border bg-surface pl-7 pr-2 text-[11px] font-semibold tabular-nums text-text placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          {numericAmount > 0 ? (
            <p className="mt-0.5 text-[9px] tabular-nums text-text-muted">
              {formatRupiah(numericAmount)}
            </p>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label
              htmlFor={`${baseId}-category`}
              className="block text-[10px] font-medium text-text-secondary"
            >
              Kategori
            </label>
            <select
              id={`${baseId}-category`}
              value={category}
              onChange={(event) => setCategory(event.target.value)}
              className="select-control mt-0.5 h-8 w-full appearance-none rounded-lg border border-border bg-surface pl-2 pr-6 text-[11px] text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {categories.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label
              htmlFor={`${baseId}-account`}
              className="block text-[10px] font-medium text-text-secondary"
            >
              Rekening
            </label>
            <select
              id={`${baseId}-account`}
              value={account}
              onChange={(event) => setAccount(event.target.value)}
              className="select-control mt-0.5 h-8 w-full appearance-none rounded-lg border border-border bg-surface pl-2 pr-6 text-[11px] text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            >
              {ACCOUNTS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>
        </div>

        {error ? (
          <p role="alert" className="text-[10px] font-medium text-danger">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={disabled}
          className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-[11px] font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          Simpan transaksi
        </button>
      </form>
    </div>
  );
}

function SavingsForm({
  balance,
  accounts,
  onCancel,
  onSubmit,
}: {
  balance: number;
  accounts: { name: string; balance: number }[];
  onCancel: () => void;
  onSubmit: (amount: number, accountName: string) => string | null;
}) {
  const baseId = useId();
  const [amount, setAmount] = useState("");
  const [account, setAccount] = useState(ACCOUNTS[0]);
  const [error, setError] = useState<string | null>(null);
  const numericAmount = Number(amount || "0");
  const selectedAccount = accounts.find((item) => item.name === account);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const message = onSubmit(numericAmount, account);
    if (message) setError(message);
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <FormBackButton onCancel={onCancel} />
        <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-text-muted">
          Demo
        </span>
      </div>
      <p className="mt-2 text-sm font-bold tracking-tight text-text">
        Sisihkan dana
      </p>
      <p className="mt-1 text-[10px] leading-relaxed text-text-secondary">
        Pindahkan sebagian saldo ke tabungan. Saldo rekening akan berkurang dan
        total tabungan bertambah.
      </p>

      <form onSubmit={handleSubmit} className="mt-2.5 space-y-2">
        <div>
          <label
            htmlFor={`${baseId}-amount`}
            className="block text-[10px] font-medium text-text-secondary"
          >
            Nominal
          </label>
          <div className="relative mt-0.5">
            <span className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 text-[11px] font-medium text-text-muted">
              Rp
            </span>
            <input
              id={`${baseId}-amount`}
              inputMode="numeric"
              value={amount}
              onChange={(event) => {
                setAmount(event.target.value.replace(/\D/g, "").slice(0, 10));
                setError(null);
              }}
              placeholder="0"
              className="h-8 w-full rounded-lg border border-border bg-surface pl-7 pr-2 text-[11px] font-semibold tabular-nums text-text placeholder:text-text-muted focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
          </div>
          <p className="mt-0.5 text-[9px] tabular-nums text-text-muted">
            Total saldo tersedia: {formatRupiah(balance)}
          </p>
        </div>

        <div>
          <label
            htmlFor={`${baseId}-account`}
            className="block text-[10px] font-medium text-text-secondary"
          >
            Sumber dana
          </label>
          <select
            id={`${baseId}-account`}
            value={account}
            onChange={(event) => {
              setAccount(event.target.value);
              setError(null);
            }}
            className="select-control mt-0.5 h-8 w-full appearance-none rounded-lg border border-border bg-surface pl-2 pr-6 text-[11px] text-text focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            {accounts.map((item) => (
              <option key={item.name} value={item.name}>
                {item.name} — {formatRupiah(item.balance)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_SAVINGS.map(({ label, value }) => (
            <button
              key={value}
              type="button"
              onClick={() => {
                setAmount(String(value));
                setError(null);
              }}
              aria-pressed={numericAmount === value}
              className={`rounded-lg border px-2 py-1 text-[10px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ${
                numericAmount === value
                  ? "border-primary/40 bg-primary-soft text-primary"
                  : "border-border bg-surface text-text-secondary hover:border-border-strong hover:text-text"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {error ? (
          <p role="alert" className="text-[10px] font-medium text-danger">
            {error}
          </p>
        ) : null}

        <button
          type="submit"
          disabled={numericAmount <= 0}
          className="inline-flex h-8 w-full items-center justify-center gap-1.5 rounded-lg bg-primary px-3 text-[11px] font-semibold text-white transition-colors hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-40"
        >
          <PiggyBank className="h-3.5 w-3.5" aria-hidden="true" />
          Sisihkan ke tabungan
        </button>
        {selectedAccount ? (
          <p className="text-[9px] tabular-nums text-text-muted">
            Saldo {selectedAccount.name}: {formatRupiah(selectedAccount.balance)}
          </p>
        ) : null}
      </form>
    </div>
  );
}
