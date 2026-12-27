import React from "react";
import { getAdminTransactionsAction } from "@/app/actions/transaction/transaction-actions";
import TransactionsView from "@/app/components/containers/transactions/TransactionsView";
import { ListingHeader } from "@/app/components/shared/ListingHeader";

export const metadata = {
  title: "System Transactions | Admin",
};

export default async function AdminTransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = sp.page ? parseInt(sp.page, 10) : 1;
  const limit = 10;

  const res = await getAdminTransactionsAction(page, limit);

  const transactions = res.success && res.data ? res.data.transactions : [];
  const total = res.success && res.data ? res.data.total : 0;
  const totalPages = res.success && res.data ? res.data.totalPages : 1;

  return (
    <div className="max-w-[1600px] mx-auto space-y-6 pb-8">
      <ListingHeader
        eyebrow="Administration"
        title="System transactions"
        subtitle="Overview of all platform payments, escrow movements, refunds, and payouts."
      />

      <TransactionsView
        transactions={transactions}
        total={total}
        totalPages={totalPages}
        role="admin"
      />
    </div>
  );
}
