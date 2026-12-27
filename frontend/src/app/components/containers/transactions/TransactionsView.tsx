"use client";

import React from "react";
import { Transaction } from "@/shared/types/transactionTypes";
import { ArrowUpRight, ArrowDownRight, CreditCard } from "lucide-react";
import { StatusBadge } from "@/app/components/shared/StatusBadge";
import { EmptyState } from "@/app/components/shared/EmptyState";
import { formatCurrency, formatDateTime, formatLabel } from "@/lib/format";

interface Props {
  transactions: Transaction[];
  total: number;
  totalPages: number;
  role: "client" | "worker" | "admin";
}

export default function TransactionsView({
  transactions,
  total,
  totalPages,
  role,
}: Props) {
  const currentPage = 1;

  return (
    <div className="bg-white rounded-2xl border border-[#E3E7E2] shadow-[0_1px_2px_rgba(15,41,30,0.03)] overflow-hidden">
      <div className="px-6 py-5 border-b border-[#E3E7E2] flex justify-between items-center gap-4">
        <div className="flex items-center gap-2.5">
          <CreditCard className="w-5 h-5 text-[#0F291E]" strokeWidth={1.75} />
          <h2 className="font-heading text-[18px] font-semibold text-[#0F291E]">
            Transaction history
          </h2>
        </div>
        <div className="text-[13px] text-[#66736B]">
          Total:{" "}
          <span className="font-semibold text-[#0F291E] tabular-nums">
            {total}
          </span>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="p-6">
          <EmptyState
            icon={<CreditCard className="w-5 h-5" strokeWidth={1.75} />}
            title="No transactions yet"
            description="Payments, refunds, and wallet movements will appear here."
            className="border-0 py-10"
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13.5px] whitespace-nowrap">
            <thead className="bg-[#F8F7F4] border-b border-[#E3E7E2] text-[12px] font-medium text-[#66736B]">
              <tr>
                <th className="px-6 py-3.5">Transaction ID</th>
                <th className="px-6 py-3.5">Date</th>
                <th className="px-6 py-3.5">Type</th>
                <th className="px-6 py-3.5">Source</th>
                {role === "admin" && <th className="px-6 py-3.5">User ID</th>}
                <th className="px-6 py-3.5 text-right">Amount</th>
                <th className="px-6 py-3.5 text-center">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E3E7E2]/70">
              {transactions.map((tx) => (
                <tr
                  key={tx.transactionId}
                  className="hover:bg-[#E8EFE9]/35 transition-colors"
                >
                  <td className="px-6 py-4 font-mono text-[12.5px] text-[#66736B]">
                    {tx.transactionId.slice(0, 12)}…
                  </td>
                  <td className="px-6 py-4 text-[#18221D]">
                    {formatDateTime(tx.createdAt)}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11.5px] font-medium border ${
                        tx.type === "CREDIT"
                          ? "bg-[#E8EFE9] text-[#1B4332] border-[#C9D8CC]"
                          : "bg-[#FEF3F2] text-[#B42318] border-[#F8D0CB]"
                      }`}
                    >
                      {tx.type === "CREDIT" ? (
                        <ArrowDownRight className="w-3 h-3" strokeWidth={2} />
                      ) : (
                        <ArrowUpRight className="w-3 h-3" strokeWidth={2} />
                      )}
                      {formatLabel(tx.type)}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-[#18221D] font-medium">
                    {formatLabel(tx.source)}
                  </td>
                  {role === "admin" && (
                    <td className="px-6 py-4 font-mono text-[12px] text-[#66736B]">
                      {tx.userId.slice(0, 8)}…
                    </td>
                  )}
                  <td
                    className={`px-6 py-4 text-right font-heading font-semibold tabular-nums ${
                      tx.type === "CREDIT" ? "text-[#1B4332]" : "text-[#18221D]"
                    }`}
                  >
                    {formatCurrency(tx.amount, {
                      decimals: 2,
                      showSign: tx.type === "CREDIT" ? "CREDIT" : "DEBIT",
                    })}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <StatusBadge status={tx.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {totalPages > 1 && (
        <div className="px-6 py-3.5 border-t border-[#E3E7E2] bg-[#F8F7F4]/50 flex justify-center">
          <p className="text-[12.5px] text-[#66736B]">
            Showing page {currentPage} of {totalPages}
          </p>
        </div>
      )}
    </div>
  );
}
