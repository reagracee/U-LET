"use client";

import React from "react";
import { Banknote, Wallet } from "lucide-react";
import { formatWithdrawRupiah } from "../utils/withdraw-helpers";

interface WithdrawBalanceCardProps {
  balance: number;
}

export const WithdrawBalanceCard: React.FC<WithdrawBalanceCardProps> = ({
  balance,
}) => {
  return (
    <section
      aria-label="Saldo Utama U-LET"
      className="rounded-[22px] bg-gradient-to-br from-[#022f3a] via-[#06434b] to-[#0b5b49] px-5 py-4 sm:px-6 sm:py-5 text-white shadow-[0_12px_28px_rgba(2,47,58,0.16)] flex items-center justify-between gap-4"
    >
      <div className="min-w-0">
        <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#cbe7d4] mb-1">
          <Wallet className="w-3.5 h-3.5 text-[#7ed957]" />
          <span>Saldo Utama U-LET</span>
        </span>
        <strong className="block font-heading text-[26px] sm:text-[30px] font-extrabold tracking-tight leading-tight">
          {formatWithdrawRupiah(balance)}
        </strong>
        <small className="block text-[11.5px] text-[#b4d3c8] mt-1">
          Sumber dana penarikan tunai
        </small>
      </div>

      <span
        aria-hidden="true"
        className="h-12 w-12 rounded-2xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 text-[#7ed957]"
      >
        <Banknote className="w-6 h-6" />
      </span>
    </section>
  );
};
