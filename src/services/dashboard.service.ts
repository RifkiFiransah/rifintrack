import { prisma } from "@/lib/prisma";
import { listAccounts, type AccountView } from "@/services/account.service";
import { listTransactions, type TransactionView } from "@/services/transaction.service";

export type CashFlowPoint = {
  label: string;
  income: number;
  expense: number;
};

export type ExpenseTrendRange = "daily" | "weekly" | "monthly";

export type ExpenseTrendPoint = {
  label: string;
  amount: number;
};

export type ExpenseTrend = Record<ExpenseTrendRange, ExpenseTrendPoint[]>;

export type ExpenseCategorySlice = {
  id: string | null;
  name: string;
  amount: number;
  share: number;
};

export type BudgetSummaryView = {
  name: string;
  totalLimit: number;
  totalSpent: number;
  share: number;
  items: Array<{
    id: string;
    name: string;
    limit: number;
    spent: number;
    share: number;
  }>;
};

export type DashboardData = {
  monthLabel: string;
  totalBalance: number;
  activeAccounts: number;
  accounts: AccountView[];
  monthlyIncome: number;
  monthlyExpense: number;
  totalSavings: number;
  cashFlow: CashFlowPoint[];
  expenseByCategory: ExpenseCategorySlice[];
  expenseTrend: ExpenseTrend;
  recentTransactions: TransactionView[];
};

const MONTH_SHORT = new Intl.DateTimeFormat("id-ID", {
  month: "short",
  timeZone: "UTC",
});

const MONTH_LONG = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const DAY_MONTH = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "short",
  timeZone: "UTC",
});

function startOfMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 1));
}

function startOfDay(date: Date) {
  return new Date(
    Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()),
  );
}

function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * 86_400_000);
}

type TrendSource = {
  type: string;
  amount: bigint;
  transactionDate: Date;
};

type TrendBucket = { key: string; label: string; amount: bigint };

function buildExpenseTrend(
  transactions: TrendSource[],
  now: Date,
): ExpenseTrend {
  const today = startOfDay(now);

  const dayBuckets: TrendBucket[] = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(today, index - 6);
    return {
      key: date.toISOString().slice(0, 10),
      label: DAY_MONTH.format(date),
      amount: 0n,
    };
  });

  const weekStart = addDays(today, -((today.getUTCDay() + 6) % 7));
  const weekBuckets: TrendBucket[] = Array.from({ length: 8 }, (_, index) => {
    const date = addDays(weekStart, (index - 7) * 7);
    return {
      key: date.toISOString().slice(0, 10),
      label: DAY_MONTH.format(date),
      amount: 0n,
    };
  });

  const monthBuckets: TrendBucket[] = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - (5 - index), 1),
    );
    return {
      key: `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}`,
      label: MONTH_SHORT.format(date),
      amount: 0n,
    };
  });

  const dayMap = new Map(dayBuckets.map((bucket) => [bucket.key, bucket]));
  const weekMap = new Map(weekBuckets.map((bucket) => [bucket.key, bucket]));
  const monthMap = new Map(monthBuckets.map((bucket) => [bucket.key, bucket]));

  for (const transaction of transactions) {
    if (transaction.type !== "EXPENSE") continue;

    const date = startOfDay(transaction.transactionDate);
    const weekKey = addDays(date, -((date.getUTCDay() + 6) % 7))
      .toISOString()
      .slice(0, 10);

    const day = dayMap.get(date.toISOString().slice(0, 10));
    if (day) day.amount += transaction.amount;

    const week = weekMap.get(weekKey);
    if (week) week.amount += transaction.amount;

    const month = monthMap.get(
      `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}`,
    );
    if (month) month.amount += transaction.amount;
  }

  const toPoints = (buckets: TrendBucket[]): ExpenseTrendPoint[] =>
    buckets.map((bucket) => ({
      label: bucket.label,
      amount: Number(bucket.amount),
    }));

  return {
    daily: toPoints(dayBuckets),
    weekly: toPoints(weekBuckets),
    monthly: toPoints(monthBuckets),
  };
}

export async function getDashboardData(userId: string): Promise<DashboardData> {
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth();

  const months = Array.from({ length: 6 }, (_, index) => {
    const offset = 5 - index;
    const start = startOfMonth(currentYear, currentMonth - offset);
    const end = startOfMonth(currentYear, currentMonth - offset + 1);
    return {
      key: `${start.getUTCFullYear()}-${start.getUTCMonth() + 1}`,
      label: MONTH_SHORT.format(start),
      start,
      end,
    };
  });

  const rangeStart = months[0].start;
  const rangeEnd = months[months.length - 1].end;
  const current = months[months.length - 1];

  const [accounts, savingsRows, recentTransactions, transactions] =
    await Promise.all([
      listAccounts(userId),
      prisma.goalMovement.groupBy({
        by: ["type"],
        where: { goal: { userId } },
        _sum: { amount: true },
      }),
      listTransactions(userId, { take: 5 }),
      prisma.financialTransaction.findMany({
        where: {
          userId,
          status: "POSTED",
          type: { in: ["INCOME", "EXPENSE"] },
          transactionDate: { gte: rangeStart, lt: rangeEnd },
        },
        select: {
          type: true,
          amount: true,
          transactionDate: true,
          categoryId: true,
          category: { select: { name: true } },
        },
      }),
    ]);

  const totalBalance = accounts
    .filter((account) => !account.isArchived)
    .reduce((sum, account) => sum + account.balance, 0);

  const buckets = new Map(
    months.map((month) => [month.key, { income: 0n, expense: 0n }]),
  );

  for (const transaction of transactions) {
    const date = transaction.transactionDate;
    const key = `${date.getUTCFullYear()}-${date.getUTCMonth() + 1}`;
    const bucket = buckets.get(key);
    if (!bucket) continue;

    if (transaction.type === "INCOME") {
      bucket.income += transaction.amount;
    } else {
      bucket.expense += transaction.amount;
    }
  }

  const cashFlow: CashFlowPoint[] = months.map((month) => {
    const bucket = buckets.get(month.key) ?? { income: 0n, expense: 0n };
    return {
      label: month.label,
      income: Number(bucket.income),
      expense: Number(bucket.expense),
    };
  });

  const currentBucket = buckets.get(current.key) ?? {
    income: 0n,
    expense: 0n,
  };

  const expenseByCategoryId = new Map<
    string,
    { name: string; amount: bigint }
  >();

  let totalExpense = 0n;

  for (const transaction of transactions) {
    if (transaction.type !== "EXPENSE") continue;
    if (transaction.transactionDate < current.start) continue;
    if (transaction.transactionDate >= current.end) continue;

    totalExpense += transaction.amount;

    const key = transaction.categoryId ?? "uncategorized";
    const entry = expenseByCategoryId.get(key) ?? {
      name: transaction.category?.name ?? "Tanpa kategori",
      amount: 0n,
    };
    entry.amount += transaction.amount;
    expenseByCategoryId.set(key, entry);
  }

  const sortedExpenses = [...expenseByCategoryId.entries()]
    .map(([id, entry]) => ({
      id: id === "uncategorized" ? null : id,
      name: entry.name,
      amount: entry.amount,
    }))
    .sort((a, b) => (a.amount > b.amount ? -1 : a.amount < b.amount ? 1 : 0));

  const top = sortedExpenses.slice(0, 7);
  const rest = sortedExpenses
    .slice(7)
    .reduce((sum, entry) => sum + entry.amount, 0n);

  const toShare = (amount: bigint) =>
    totalExpense > 0n ? Number(amount) / Number(totalExpense) : 0;

  const expenseByCategory: ExpenseCategorySlice[] = top.map((entry) => ({
    id: entry.id,
    name: entry.name,
    amount: Number(entry.amount),
    share: toShare(entry.amount),
  }));

  if (rest > 0n) {
    expenseByCategory.push({
      id: "rest",
      name: "Kategori lain",
      amount: Number(rest),
      share: toShare(rest),
    });
  }

  let totalSavings = 0n;
  for (const row of savingsRows) {
    const amount = row._sum.amount ?? 0n;
    totalSavings += row.type === "CONTRIBUTION" ? amount : -amount;
  }

  return {
    monthLabel: MONTH_LONG.format(current.start),
    totalBalance,
    activeAccounts: accounts.filter((account) => !account.isArchived).length,
    accounts,
    monthlyIncome: Number(currentBucket.income),
    monthlyExpense: Number(currentBucket.expense),
    totalSavings: Number(totalSavings),
    cashFlow,
    expenseByCategory,
    expenseTrend: buildExpenseTrend(transactions, now),
    recentTransactions,
  };
}
