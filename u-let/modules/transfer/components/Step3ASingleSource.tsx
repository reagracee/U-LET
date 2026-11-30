"use client";

import React from "react";
import { BrandIcon } from "@/components/brand";
import { FundingSource } from "../types";

interface Step3ASingleSourceProps {
  sources: FundingSource[];
  requiredAmount: number;
  selectedSourceId: string;
  onSelectSourceId: (id: string) => void;
  onBack: () => void;
  onProceed: () => void;
}

export const Step3ASingleSource: React.FC<Step3ASingleSourceProps> = ({
  sources,
  requiredAmount,
  selectedSourceId,
  onSelectSourceId,
  onBack,
  onProceed,
}) => {
  const selectedSource = sources.find((s) => s.id === selectedSourceId);
  const isBalanceSufficient = selectedSource ? selectedSource.balance >= requiredAmount : false;

  const formattedRequired = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(requiredAmount);

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* In-flow Back Button */}
      <button
        type="button"
        onClick={onBack}
        className="page-back inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#dce9df] bg-[#f3f8f1] hover:bg-[#eaf5e5] text-xs font-bold text-[#276445] transition-all cursor-pointer mb-2"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="m15 18-6-6 6-6" />
        </svg>
        <span>Detail Transfer</span>
      </button>

      {/* Banner Nominal Dibutuhkan (WF 9) */}
      <div className="required-amount w-full rounded-2xl bg-[#009339] text-white p-4 text-center shadow-[0_7px_17px_rgba(0,147,57,0.13)]">
        <small className="block text-[10px] tracking-widest text-[#e6f7eb] uppercase font-bold">
          NOMINAL TRANSFER
        </small>
        <strong className="block font-heading font-extrabold text-2xl sm:text-3xl text-white mt-1">
          {formattedRequired}
        </strong>
      </div>

      <div className="section-title my-2">
        <h2 className="font-heading font-extrabold text-base text-[#022f3a]">Pilih Sumber Dana</h2>
        <p className="text-xs text-[#718681]">
          Pilih satu rekening atau e-wallet untuk membayar seluruh nominal transaksi.
        </p>
      </div>

      {/* Daftar Sumber Dana (WF 9 Step 3A) */}
      <div className="source-list space-y-2.5">
        {sources.map((source) => {
          const isSelected = selectedSourceId === source.id;
          const hasEnough = source.balance >= requiredAmount;
          const formattedBal = new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
          }).format(source.balance);

          return (
            <div
              key={source.id}
              onClick={() => {
                if (hasEnough) onSelectSourceId(source.id);
              }}
              className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                isSelected
                  ? "border-[#8bcf78] bg-[#fbfff9] shadow-sm ring-1 ring-[#8bcf78]"
                  : !hasEnough
                  ? "border-[#ebd7d7] bg-[#fcf9f9] opacity-75 cursor-not-allowed"
                  : "border-[#e1ebe4] bg-white hover:border-[#b8deb3] hover:bg-[#fbfef9]"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#eff8ea] text-[#1c783c] font-black font-heading text-xs flex items-center justify-center overflow-hidden p-1 shadow-2xs">
                  {source.id === "ulet" ? (
                    <BrandIcon size={28} className="w-full h-full object-contain" />
                  ) : (
                    source.name.slice(0, 2).toUpperCase()
                  )}
                </div>
                <div>
                  <b className="block text-xs font-bold text-[#022f3a]">{source.name}</b>
                  <small className="block text-[11px] text-[#80928e]">
                    Saldo: <b>{formattedBal}</b>
                  </small>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {!hasEnough && (
                  <span className="text-[10px] font-bold text-[#c54c4c] bg-[#fff0ef] px-2 py-0.5 rounded-md">
                    Saldo kurang
                  </span>
                )}
                <div
                  className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                    isSelected ? "border-[#009339] bg-[#009339]" : "border-[#b9cfc0] bg-white"
                  }`}
                >
                  {isSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer Actions (WF 9) */}
      <div className="footer-actions grid grid-cols-2 gap-3 pt-4 border-t border-[#edf2ee]">
        <button
          type="button"
          onClick={onBack}
          className="btn btn-outline py-3 px-4 rounded-xl border border-[#d6e7d0] bg-[#edf5e9] text-[#185b3e] text-xs font-bold hover:bg-[#e4efe0] transition-all cursor-pointer"
        >
          Kembali
        </button>
        <button
          type="button"
          disabled={!selectedSourceId || !isBalanceSufficient}
          onClick={onProceed}
          className={`btn btn-primary py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            !selectedSourceId || !isBalanceSufficient
              ? "bg-[#dce6dc] text-[#91a396] cursor-not-allowed"
              : "bg-[#7ed957] hover:bg-[#6ecb46] text-[#022f3a] shadow-sm"
          }`}
        >
          Lanjutkan
        </button>
      </div>
    </div>
  );
};
