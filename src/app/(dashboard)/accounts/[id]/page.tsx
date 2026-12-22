import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { AccountDetail } from "@/features/accounts/account-detail";
import { getSession } from "@/lib/auth";
import { getAccount } from "@/services/account.service";
import { listTransactions } from "@/services/transaction.service";

export const metadata: Metadata = {
  title: "Detail rekening",
};

export default async function AccountDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const { id } = await params;
  const account = await getAccount(session.user.id, id);
  if (!account) notFound();

  const transactions = await listTransactions(session.user.id, {
    accountId: account.id,
    take: 500,
  });

  return <AccountDetail account={account} transactions={transactions} />;
}
