"use client";

import React from "react";
import { ArrowRight, Info, Landmark, Store } from "lucide-react";
import { WithdrawMethodOption } from "../types";
import { WithdrawBalanceCard } from "./WithdrawBalanceCard";

interface Step1WithdrawMethodProps {
  mainBalance: number;
  methods: WithdrawMethodOption[];
  onSelectMethod: (method: WithdrawMethodOption) => void;
}

export const Step1WithdrawMethod: React.FC<Step1WithdrawMethodProps> = ({
  mainBalance,
  methods,
  onSelectMethod,
}) => {
  return (
    <div className="max-w-[780px] mx-auto space-y-5 animate-fadeIn">
      {/* Section 1: Saldo Utama */}
      <WithdrawBalanceCard balance={mainBalance} />

      {/* Section 2: Pilih Metode Penarikan */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-heading text-[18px] sm:text-[19px] font-bold text-[#022f3a]">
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
                  <strong className="block font-heading text-[17px] font-bold text-[#022f3a] leading-tight">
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
    </div>
  );
};
