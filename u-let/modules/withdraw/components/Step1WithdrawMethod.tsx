"use client";

import React from "react";
import {
  ArrowRight,
  History,
  Info,
  Landmark,
  Store,
} from "lucide-react";
import { WithdrawMethodOption, WithdrawTransactionItem } from "../types";
import {
  formatWithdrawRupiah,
  formatWithdrawWibDateTime,
  getWithdrawStatusBadge,
} from "../utils/withdraw-helpers";
import { WithdrawBalanceCard } from "./WithdrawBalanceCard";

interface Step1WithdrawMethodProps {
  mainBalance: number;
  methods: WithdrawMethodOption[];
  recentTransactions: WithdrawTransactionItem[];
  onSelectMethod: (method: WithdrawMethodOption) => void;
  onInspectTransaction: (tx: WithdrawTransactionItem) => void;
}

export const Step1WithdrawMethod: React.FC<Step1WithdrawMethodProps> = ({
  mainBalance,
  methods,
  recentTransactions,
  onSelectMethod,
  onInspectTransaction,
}) => {
  return (
    <div className="max-w-[780px] mx-auto space-y-5 animate-fadeIn">
      {/* Section 1: Saldo Utama */}
      <WithdrawBalanceCard balance={mainBalance} />

      {/* Section 2: Pilih Metode Penarikan */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-raleway text-[18px] sm:text-[19px] font-bold text-[#022f3a]">
            Pilih Metode Penarikan
          </h2>
          <span className="inline-flex items-center rounded-full bg-[#eef8e8] border border-[#d1e9ca] px-2.5 py-0.5 text-[11px] font-bold text-[#009339]">
            {methods.length} Metode
          </span>
        </div>

        <div
          className="grid grid-cols-1 sm:grid-cols-3 gap-3.5"
          aria-label="Metode penarikan tunai"
        >
          {methods.map((method) => {
            const isAtm = method.code === "ATM_BANK";
            return (
              <button
                key={method.id}
                type="button"
                onClick={() => onSelectMethod(method)}
                aria-label={`Pilih ${method.name}`}
                className="group text-left rounded-[20px] border border-[#dce8de] bg-white p-4 shadow-[0_6px_18px_rgba(2,47,58,0.03)] transition-all hover:border-[#7ed957] hover:bg-[#f7fcf6] hover:-translate-y-0.5 hover:shadow-[0_12px_26px_rgba(0,147,57,0.08)] cursor-pointer flex flex-col justify-between min-h-[146px]"
              >
                <div className="flex items-start justify-between mb-4">
                  <span
                    className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl transition-colors ${
                      isAtm
                        ? "bg-[#e7f3f2] text-[#022f3a] group-hover:bg-[#7ed957]"
                        : "bg-[#ebf8e6] text-[#009339] group-hover:bg-[#7ed957] group-hover:text-[#022f3a]"
                    }`}
                  >
                    {isAtm ? (
                      <Landmark className="w-5 h-5" />
                    ) : (
                      <Store className="w-5 h-5" />
                    )}
                  </span>

                  <ArrowRight className="w-4 h-4 text-[#7c9497] group-hover:text-[#009339] group-hover:translate-x-0.5 transition-all" />
                </div>

                <div>
                  <span className="block text-[10px] font-extrabold tracking-[0.07em] uppercase text-[#009339] mb-1">
                    {isAtm ? "CARDLESS" : "GERAI RETAIL"}
                  </span>
                  <strong className="block font-raleway text-[17px] font-bold text-[#022f3a] leading-tight">
                    {method.name}
                  </strong>
                  <small className="block text-[12px] text-[#647d81] mt-1">
                    {method.serviceType}
                  </small>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Section 3: Info Sumber Dana */}
      <div className="flex items-center gap-2.5 rounded-[14px] border border-[#d6e8d5] bg-[#f4faf2] px-4 py-3 text-[13px] text-[#45685a]">
        <Info className="w-4 h-4 text-[#009339] shrink-0" />
        <span>Penarikan hanya menggunakan Saldo Utama U-LET.</span>
      </div>

      {/* Section 4: Riwayat Withdraw Terbaru */}
      <section className="rounded-[20px] border border-[#dce8de] bg-white overflow-hidden shadow-[0_6px_18px_rgba(2,47,58,0.03)]">
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-[#edf3ee]">
          <h3 className="font-raleway text-[15px] font-bold text-[#022f3a]">
            Riwayat Withdraw
          </h3>
          <span className="text-[11.5px] font-semibold text-[#6a8185]">
            Terbaru
          </span>
        </div>

        {recentTransactions.length === 0 ? (
          <div className="py-8 px-4 text-center text-[#6c8387]">
            <History className="w-7 h-7 mx-auto mb-2 text-[#9ab5a3]" />
            <p className="text-[13.5px]">Belum ada riwayat Withdraw.</p>
          </div>
        ) : (
          <div className="divide-y divide-[#eef4ef]">
            {recentTransactions.slice(0, 4).map((item) => {
              const badge = getWithdrawStatusBadge(item.status, item.refundStatus);
              const isAtm = item.methodCode === "ATM_BANK";
              const toneClass =
                badge.tone === "success"
                  ? "bg-[#e8f7e4] text-[#009339] border-[#c8e8c1]"
                  : badge.tone === "pending"
                  ? "bg-[#fff8e4] text-[#b7791f] border-[#f4e0a8]"
                  : badge.tone === "refunded"
                  ? "bg-[#e8f4f2] text-[#022f3a] border-[#c3dfd9]"
                  : badge.tone === "failed"
                  ? "bg-[#fdecec] text-[#c53030] border-[#f6c4c4]"
                  : "bg-[#f3f5f4] text-[#617477] border-[#dde4e0]";

              const canInspect = item.status === "PENDING";

              return (
                <div
                  key={item.id}
                  onClick={
                    canInspect ? () => onInspectTransaction(item) : undefined
                  }
                  role={canInspect ? "button" : undefined}
                  tabIndex={canInspect ? 0 : undefined}
                  onKeyDown={
                    canInspect
                      ? (e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onInspectTransaction(item);
                          }
                        }
                      : undefined
                  }
                  className={`flex items-center gap-3.5 px-5 py-3.5 ${
                    canInspect
                      ? "hover:bg-[#f7fcf6] cursor-pointer transition-colors"
                      : ""
                  }`}
                >
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#f1f8ef] text-[#009339] shrink-0">
                    {isAtm ? (
                      <Landmark className="w-4 h-4" />
                    ) : (
                      <Store className="w-4 h-4" />
                    )}
                  </span>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <b className="font-raleway text-[14px] font-bold text-[#022f3a] truncate">
                        {item.methodName}
                      </b>
                      <span
                        className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10.5px] font-bold ${toneClass}`}
                      >
                        {badge.label}
                      </span>
                    </div>
                    <small className="block text-[11.5px] text-[#698084] truncate mt-0.5">
                      {formatWithdrawWibDateTime(item.createdAt)} ·{" "}
                      {item.transactionCode}
                    </small>
                  </div>

                  <div className="text-right shrink-0">
                    <strong className="block font-raleway text-[14.5px] font-extrabold text-[#022f3a]">
                      {formatWithdrawRupiah(item.amount)}
                    </strong>
                    {canInspect && (
                      <small className="text-[11px] font-semibold text-[#009339]">
                        Lihat kode →
                      </small>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
