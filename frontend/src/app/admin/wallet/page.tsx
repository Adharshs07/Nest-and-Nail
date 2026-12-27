"use client";

import React, { useState, useEffect } from "react";
import {
  Wallet as WalletIcon,
  CreditCard,
  ArrowDownRight,
  ArrowUpRight,
} from "lucide-react";
import {
  getWalletBalanceAction,
  getTransactionsAction,
} from "@/app/actions/client/wallet-actions";
import { ListingHeader } from "@/app/components/shared/ListingHeader";
import { StatusBadge } from "@/app/components/shared/StatusBadge";
import { EmptyState } from "@/app/components/shared/EmptyState";
import { formatCurrency, formatDateTime, formatLabel } from "@/lib/format";

interface Transaction {
  type: "CREDIT" | "DEBIT";
  source: string;
  createdAt: string;
  amount: number;
  status: string;
}

export default function AdminWalletPage() {
  const [balance, setBalance] = useState<number>(0);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchWallet = async () => {
      setIsLoading(true);
      const balanceRes = await getWalletBalanceAction();
      if (balanceRes.success && balanceRes.data) {
        setBalance(balanceRes.data.balance);
      }
      const txRes = await getTransactionsAction();
      if (txRes.success && txRes.data) {
        const txData = Array.isArray(txRes.data)
          ? txRes.data
          : (txRes.data as { transactions?: Transaction[] }).transactions || [];
        setTransactions(txData);
      }
      setIsLoading(false);
    };
    fetchWallet();
  }, []);

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-8">
      <ListingHeader
        eyebrow="Administration"
        title="Platform wallet"
        subtitle="Monitor platform fees, administrative credits, and wallet movements."
      />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Balance Card */}
        <div className="lg:col-span-1">
          <div className="bg-[#0F291E] text-white p-7 rounded-2xl border border-[#1B4332] relative overflow-hidden h-[260px] flex flex-col justify-between">
            <div
              aria-hidden="true"
              className="absolute inset-0 texture-architectural-dark opacity-45 pointer-events-none"
            />
            <div className="relative z-10 flex justify-between items-start gap-4">
              <div>
                <p className="text-[12.5px] font-medium text-white/70">
                  Available balance
                </p>
                <h2 className="font-heading text-4xl font-semibold mt-3 tracking-[-0.025em] tabular-nums">
                  {isLoading ? "—" : formatCurrency(balance)}
                </h2>
              </div>
              <div className="p-2.5 bg-white/10 rounded-xl border border-white/10">
                <WalletIcon
                  className="text-[#B89B72]"
                  size={22}
                  strokeWidth={1.75}
                />
              </div>
            </div>
            <div className="relative z-10 border-t border-white/12 pt-4">
              <p className="text-[13px] text-white/65 leading-relaxed">
                All platform service fees and administrative credits are settled
                to this balance.
              </p>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E3E7E2] overflow-hidden flex flex-col min-h-[420px]">
          <div className="px-6 py-4 border-b border-[#E3E7E2] flex items-center gap-2.5">
            <CreditCard className="w-5 h-5 text-[#0F291E]" strokeWidth={1.75} />
            <h3 className="font-heading text-[17px] font-semibold text-[#0F291E]">
              Recent transactions
            </h3>
          </div>

          <div className="flex-1 overflow-y-auto">
            {isLoading ? (
              <div className="p-6 space-y-4 animate-pulse">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-14 rounded-xl bg-[#F8F7F4]" />
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <div className="p-6">
                <EmptyState
                  icon={<WalletIcon className="w-5 h-5" strokeWidth={1.75} />}
                  title="No transactions yet"
                  description="Platform fees will appear here once bookings are paid."
                  className="border-0 py-10"
                />
              </div>
            ) : (
              <div className="divide-y divide-[#E3E7E2]/70">
                {transactions.map((tx, idx) => (
                  <div
                    key={idx}
                    className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-[#E8EFE9]/35 transition-colors"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                          tx.type === "CREDIT"
                            ? "bg-[#E8EFE9] text-[#1B4332]"
                            : "bg-[#FEF3F2] text-[#B42318]"
                        }`}
                      >
                        {tx.type === "CREDIT" ? (
                          <ArrowDownRight size={18} strokeWidth={1.75} />
                        ) : (
                          <ArrowUpRight size={18} strokeWidth={1.75} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-medium text-[#18221D] text-[14.5px] truncate">
                          {formatLabel(tx.source)}
                        </p>
                        <p className="text-[12.5px] text-[#66736B]">
                          {formatDateTime(tx.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 flex flex-col items-end gap-1">
                      <div
                        className={`font-heading font-semibold text-[15.5px] tabular-nums ${
                          tx.type === "CREDIT"
                            ? "text-[#1B4332]"
                            : "text-[#18221D]"
                        }`}
                      >
                        {formatCurrency(tx.amount, {
                          showSign: tx.type === "CREDIT" ? "CREDIT" : "DEBIT",
                        })}
                      </div>
                      <StatusBadge status={tx.status} showIcon={false} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
