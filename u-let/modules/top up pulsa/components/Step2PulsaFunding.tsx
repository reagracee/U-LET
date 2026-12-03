"use client";

import React from "react";
import { PulsaFundingSource } from "../types";
import { formatRupiah } from "../utils/phone";

interface Step2PulsaFundingProps {
  totalDue: number;
  sources: PulsaFundingSource[];
  selectedSourceId: string;
  onSelectSource: (sourceId: string) => void;
}

const SourceTileLogo: React.FC<{ logoCode: string; name: string }> = ({
  logoCode,
  name,
}) => {
  const code = logoCode.toUpperCase();
  if (code === "ULET") {
    return (
      <div className="w-11 h-11 rounded-xl bg-[#009339] text-white font-heading font-extrabold text-xs grid place-items-center shrink-0">
        U-LET
      </div>
    );
  }
  if (code === "GOPAY") {
    return (
      <div className="w-11 h-11 rounded-xl bg-[#00AED6] text-white font-heading font-extrabold text-[11px] grid place-items-center shrink-0">
        GP
      </div>
    );
  }
  if (code === "OVO") {
    return (
      <div className="w-11 h-11 rounded-xl bg-[#4C3494] text-white font-heading font-extrabold text-[11px] grid place-items-center shrink-0">
        OVO
      </div>
    );
  }
  if (code === "DANA") {
    return (
      <div className="w-11 h-11 rounded-xl bg-[#118EEA] text-white font-heading font-extrabold text-[10px] grid place-items-center shrink-0">
        DANA
      </div>
    );
  }
  if (code === "SHOPEEPAY" || code === "SHOPEE") {
    return (
      <div className="w-11 h-11 rounded-xl bg-[#EE4D2D] text-white font-heading font-extrabold text-[10px] grid place-items-center shrink-0">
        SPay
      </div>
    );
  }
  return (
    <div className="w-11 h-11 rounded-xl bg-[#eaf1ec] text-[#022f3a] font-heading font-extrabold text-xs grid place-items-center shrink-0">
      {name.slice(0, 3).toUpperCase()}
    </div>
  );
};

export const Step2PulsaFunding: React.FC<Step2PulsaFundingProps> = ({
  totalDue,
  sources,
  selectedSourceId,
  onSelectSource,
}) => {
  return (
    <div className="space-y-4 animate-fadeIn">
      <h2 className="font-heading font-extrabold text-xl text-[#022f3a]">
        Pilih Sumber Dana
      </h2>

      {/* Total Pembayaran Card (#009339 background, white text) */}
      <div className="w-full rounded-2xl bg-[#009339] text-white p-5 text-center shadow-[0_8px_20px_rgba(0,147,57,0.16)]">
        <small className="block text-xs font-bold text-[#e6f7eb] tracking-wide">
          Total Pembayaran
        </small>
        <strong className="block font-heading font-extrabold text-2xl sm:text-3xl text-white mt-1">
          {formatRupiah(totalDue)}
        </strong>
      </div>

      {/* Daftar Sumber Dana (Single Selection Only) */}
      <div className="space-y-2.5">
        {sources.map((source) => {
          const selected = selectedSourceId === source.id;
          const insufficient = source.balance < totalDue;

          return (
            <button
              key={source.id}
              type="button"
              disabled={insufficient}
              aria-pressed={selected}
              onClick={() => {
                if (!insufficient) onSelectSource(source.id);
              }}
              className={`w-full flex items-center gap-3 p-3.5 rounded-2xl border text-left transition-all ${
                insufficient
                  ? "bg-[#f8faf8] border-[#e7ece8] opacity-55 cursor-not-allowed"
                  : selected
                  ? "bg-[#f3fbf0] border-[#52bb37] shadow-xs cursor-pointer"
                  : "bg-white border-[#dce8df] hover:border-[#9cd887] hover:shadow-2xs cursor-pointer"
              }`}
            >
              <SourceTileLogo logoCode={source.logoCode} name={source.name} />

              <div className="flex-1 min-w-0">
                <b className="block text-sm font-bold text-[#022f3a] truncate">
                  {source.name}
                </b>
                <span className="block text-[11px] text-[#788d87]">
                  {source.account}
                </span>
              </div>

              <strong className="text-sm font-extrabold text-[#022f3a] shrink-0">
                {formatRupiah(source.balance)}
              </strong>

              {/* Radio Control */}
              <span
                aria-hidden="true"
                className={`w-5 h-5 rounded-full border-2 grid place-items-center shrink-0 transition-colors ${
                  selected
                    ? "bg-[#009339] border-[#009339]"
                    : "border-[#c2d4c6] bg-white"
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
