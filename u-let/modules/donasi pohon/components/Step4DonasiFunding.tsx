"use client";

import React from "react";
import { ProviderLogo } from "@/components/brand";
import { DonasiFundingSource } from "../types";
import { formatDonasiMoney } from "../utils/donasi-helpers";

interface Step4DonasiFundingProps {
  amount: number;
  sources: DonasiFundingSource[];
  selectedSourceId: string;
  onSelectSource: (sourceId: string) => void;
}

export const Step4DonasiFunding: React.FC<Step4DonasiFundingProps> = ({
  amount,
  sources,
  selectedSourceId,
  onSelectSource,
}) => {
  return (
    <div className="max-w-[580px] mx-auto animate-fadeIn">
      <h2 className="font-heading text-[21px] font-bold text-[#022f3a] mb-4">
        Pilih Sumber Dana
      </h2>

      {/* Soft-green total card matching MU 20 / WF 20 */}
      <div className="rounded-[18px] border border-[#cce4c7] bg-gradient-to-br from-[#f2faee] to-[#e7f5e1] px-5 py-4 text-center mb-4">
        <small className="block text-[12px] font-bold uppercase tracking-[0.06em] text-[#456d5c] mb-1">
          Total Pembayaran
        </small>
        <strong className="font-heading text-[26px] font-extrabold text-[#022f3a]">
          {formatDonasiMoney(amount)}
        </strong>
      </div>

      {/* Single-selection source rows */}
      <div className="space-y-2.5">
        {sources.map((src) => {
          const insufficient = src.balance < amount;
          const selected = selectedSourceId === src.id;

          return (
            <button
              key={src.id}
              type="button"
              disabled={insufficient}
              aria-disabled={insufficient}
              onClick={() => {
                if (!insufficient) onSelectSource(src.id);
              }}
              className={`w-full text-left rounded-[18px] border p-3.5 sm:p-4 flex items-center gap-3.5 transition-all ${
                insufficient
                  ? "border-[#e6ece7] bg-[#fafcfa] opacity-60 cursor-not-allowed"
                  : selected
                  ? "border-[#009339] bg-[#eff9eb] shadow-[0_6px_16px_rgba(0,147,57,0.08)] cursor-pointer"
                  : "border-[#dce8de] bg-white hover:border-[#7ed957] cursor-pointer"
              }`}
            >
              <ProviderLogo
                id={src.id}
                name={src.name}
                size="md"
                className="shrink-0"
              />

              <div className="flex-1 min-w-0">
                <b className="block font-heading text-[14.5px] font-bold text-[#022f3a] truncate">
                  {src.name}
                </b>
                <span className="block text-[11.5px] text-[#6d8387] truncate">
                  {src.accountNumber}
                </span>
              </div>

              <div className="text-right shrink-0 mr-1">
                <strong
                  className={`block text-[14px] font-bold ${
                    insufficient ? "text-[#b91c1c]" : "text-[#022f3a]"
                  }`}
                >
                  {formatDonasiMoney(src.balance)}
                </strong>
                {insufficient && (
                  <small className="block text-[10.5px] text-[#b91c1c]">
                    Saldo tidak cukup
                  </small>
                )}
              </div>

              <span
                aria-hidden="true"
                className={`h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${
                  selected
                    ? "border-[#009339] bg-[#009339]"
                    : "border-[#bfd2c4] bg-white"
                }`}
              >
                {selected && (
                  <span className="h-2 w-2 rounded-full bg-white" />
                )}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
