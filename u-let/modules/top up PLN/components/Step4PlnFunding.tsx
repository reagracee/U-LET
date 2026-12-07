"use client";

import React from "react";
import { PlnFundingSource } from "../types";
import { formatPlnMoney, formatPlnRupiah } from "../utils/pln-helpers";

interface Step4PlnFundingProps {
  totalDue: number;
  sources: PlnFundingSource[];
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
      <div className="w-11 h-11 rounded-xl bg-[#009339] text-white font-heading font-black text-[10px] grid place-items-center shrink-0">
        U-LET
      </div>
    );
  }
  if (code === "GOPAY") {
    return (
      <div className="w-11 h-11 rounded-xl bg-[#00AED6] text-white font-heading font-black text-[11px] grid place-items-center shrink-0">
        GP
      </div>
    );
  }
  if (code === "OVO") {
    return (
      <div className="w-11 h-11 rounded-xl bg-[#4C3494] text-white font-heading font-black text-[11px] grid place-items-center shrink-0">
        OVO
      </div>
    );
  }
  if (code === "DANA") {
    return (
      <div className="w-11 h-11 rounded-xl bg-[#118EEA] text-white font-heading font-black text-[10px] grid place-items-center shrink-0">
        DANA
      </div>
    );
  }
  if (code === "SHOPEEPAY" || code === "SHOPEE") {
    return (
      <div className="w-11 h-11 rounded-xl bg-[#EE4D2D] text-white font-heading font-black text-[10px] grid place-items-center shrink-0">
        SPay
      </div>
    );
  }
  return (
    <div className="w-11 h-11 rounded-xl bg-[#eaf1ec] text-[#022f3a] font-heading font-black text-xs grid place-items-center shrink-0">
      {name.slice(0, 3).toUpperCase()}
    </div>
  );
};

export const Step4PlnFunding: React.FC<Step4PlnFundingProps> = ({
  totalDue,
  sources,
  selectedSourceId,
  onSelectSource,
}) => {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-heading font-extrabold text-[#022f3a]">
        Pilih Sumber Dana
      </h2>

      {/* Card Total Pembayaran dengan latar #009339 & teks putih (WF 18 Step 4) */}
      <div className="rounded-2xl bg-[#009339] text-white px-5 py-4 text-center shadow-[0_8px_18px_rgba(0,147,57,0.16)]">
        <span className="block text-xs font-semibold text-[#e5f7ea]">
          Total Pembayaran
        </span>
        <strong className="block text-2xl sm:text-3xl font-heading font-extrabold text-white mt-1">
          {formatPlnMoney(totalDue)}
        </strong>
      </div>

      {/* Daftar Sumber Dana Tunggal (tanpa multi-payment) */}
      <div className="grid gap-2.5" role="radiogroup" aria-label="Sumber Dana">
        {sources.map((src) => {
          const enough = src.balance >= totalDue;
          const checked = selectedSourceId === src.id;

          return (
            <label
              key={src.id}
              className={`rounded-2xl border p-3.5 transition-all ${
                !enough
                  ? "border-[#e6ece7] bg-[#fafbfa] opacity-60 cursor-not-allowed"
                  : checked
                  ? "border-[#8dce7c] bg-[#f8fcf5] ring-1 ring-[#c6e8bd] cursor-pointer"
                  : "border-[#e0e9e2] bg-white hover:border-[#b8dcb0] hover:shadow-xs cursor-pointer"
              }`}
            >
              <div className="flex items-center gap-3">
                <SourceTileLogo logoCode={src.logoCode} name={src.name} />
                <div className="min-w-0 flex-1">
                  <strong className="block text-xs font-heading font-extrabold text-[#173f44] truncate">
                    {src.name}
                  </strong>
                  <small className="block text-[10px] text-[#7a8d85] mt-0.5 truncate">
                    {src.account}
                  </small>
                </div>
                <span className="text-xs font-bold text-[#3f5d55] whitespace-nowrap">
                  {formatPlnRupiah(src.balance)}
                </span>
                <input
                  type="radio"
                  name="pln-funding-source"
                  value={src.id}
                  checked={checked}
                  disabled={!enough}
                  onChange={() => enough && onSelectSource(src.id)}
                  className="w-4.5 h-4.5 accent-[#009339] shrink-0 disabled:cursor-not-allowed"
                />
              </div>
              {!enough && (
                <p className="mt-1.5 pl-14 text-[10px] font-medium text-[#b27a2e]">
                  Saldo belum mencukupi
                </p>
              )}
            </label>
          );
        })}
      </div>
    </div>
  );
};
