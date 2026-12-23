import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { CategoryDetail } from "@/features/categories/category-detail";
import { getSession } from "@/lib/auth";
import { getDateFilterRange, resolveDateFilter } from "@/lib/date-range";
import { listAccounts } from "@/services/account.service";
import { getCategory } from "@/services/category.service";
import { listTransactions } from "@/services/transaction.service";

export const metadata: Metadata = {
  title: "Detail kategori",
};

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    period?: string;
    date?: string;
    from?: string;
    to?: string;
  }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const [{ id }, query] = await Promise.all([params, searchParams]);
  const category = await getCategory(session.user.id, id);
  if (!category) notFound();

  const dateFilter = resolveDateFilter(query);
  const range = getDateFilterRange(dateFilter);

  const [accounts, transactions] = await Promise.all([
    listAccounts(session.user.id),
    listTransactions(session.user.id, {
      categoryId: category.id,
      take: 500,
      from: range.from,
      to: range.to,
    }),
  ]);

  return (
    <CategoryDetail
      category={category}
      accounts={accounts}
      transactions={transactions}
      dateFilter={dateFilter}
    />
  );
}
