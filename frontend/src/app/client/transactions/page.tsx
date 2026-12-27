import React from "react";
import { getClientTransactionsAction } from "@/app/actions/transaction/transaction-actions";
import TransactionsView from "@/app/components/containers/transactions/TransactionsView";
import { ListingHeader } from "@/app/components/shared/ListingHeader";

export const metadata = {
  title: "My Transactions",
};

export default async function ClientTransactionsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const sp = await searchParams;
  const page = sp.page ? parseInt(sp.page, 10) : 1;
  const limit = 10;

  const res = await getClientTransactionsAction(page, limit);

  const transactions = res.success && res.data ? res.data.transactions : [];
  const total = res.success && res.data ? res.data.total : 0;
  const totalPages = res.success && res.data ? res.data.totalPages : 1;

  return (
    <div className="min-h-screen bg-[#F8F7F4] py-8 sm:py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <ListingHeader
          eyebrow="Payments & Wallet"
          title="My transactions"
          subtitle="Track your booking payments, consultation fees, refunds, and wallet history."
        />

        <TransactionsView
          transactions={transactions}
          total={total}
          totalPages={totalPages}
          role="client"
        />
      </div>
    </div>
  );
}
