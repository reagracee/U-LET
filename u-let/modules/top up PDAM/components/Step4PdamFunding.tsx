"use client";

import React from "react";
import { ProviderLogo } from "@/components/brand";
import { PdamFundingSource } from "../types";
import { formatPdamRupiah } from "../utils/pdam-helpers";

interface Step4PdamFundingProps {
  totalAmount: number;
  sources: PdamFundingSource[];
  selectedSourceId: string;
  onSelectSource: (sourceId: string) => void;
}

export const Step4PdamFunding: React.FC<Step4PdamFundingProps> = ({
  totalAmount,
  sources,
  selectedSourceId,
  onSelectSource,
}) => {
  return (
    <div className="space-y-4 animate-fadeIn">
      <h2 className="font-heading font-extrabold text-[19px] sm:text-[21px] text-[#022f3a]">
        Pilih Sumber Dana
      </h2>

      {/* Card Total Pembayaran (#009339 & teks putih sesuai WF 19) */}
      <div className="rounded-2xl bg-[#009339] text-white p-5 shadow-md">
        <span className="block text-xs font-semibold text-white/85">
          Total Pembayaran
        </span>
        <strong className="block font-heading font-extrabold text-2xl sm:text-3xl mt-1">
          {formatPdamRupiah(totalAmount)}
        </strong>
      </div>

      {/* Daftar Sumber Dana Vertikal */}
      <div className="space-y-2.5">
        {sources.map((src) => {
          const insufficient = src.balance < totalAmount;
          const selected = selectedSourceId === src.id;

          return (
            <button
              key={src.id}
              type="button"
              disabled={insufficient}
              onClick={() => {
                if (!insufficient) onSelectSource(src.id);
              }}
              className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center gap-3 ${
                insufficient
                  ? "bg-[#fafbfa] border-[#e7ece8] opacity-65 cursor-not-allowed"
                  : selected
                  ? "bg-[#eef9ea] border-[#61c246] shadow-xs cursor-pointer"
                  : "bg-white border-[#e0ebe3] hover:border-[#9cd887] cursor-pointer"
              }`}
            >
              <ProviderLogo
                id={src.id}
                name={src.name}
                size="md"
                className="shrink-0"
              />

              <div className="flex-1 min-w-0">
                <b className="block text-sm font-bold text-[#022f3a] truncate">
                  {src.name}
                </b>
                <span className="block text-[11px] text-[#7c908b] truncate">
                  {src.account}
                </span>
                {insufficient && (
                  <small className="block text-[10px] font-bold text-[#c24b46] mt-0.5">
                    Saldo belum mencukupi
                  </small>
                )}
              </div>

              <div className="text-right shrink-0">
                <strong className="text-sm font-extrabold text-[#022f3a]">
                  {formatPdamRupiah(src.balance)}
                </strong>
              </div>

              <span
                className={`w-5 h-5 rounded-full border-2 grid place-items-center shrink-0 transition-colors ${
                  selected
                    ? "border-[#009339] bg-[#009339]"
                    : "border-[#c7d7cb] bg-white"
                }`}
              >
                {selected && <span className="w-2 h-2 rounded-full bg-white" />}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
