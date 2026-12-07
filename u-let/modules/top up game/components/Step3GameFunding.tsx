"use client";

import React from "react";
import { GameFundingSource } from "../types";
import { formatRupiah } from "../utils/game-validators";

interface Step3GameFundingProps {
  totalDue: number;
  sources: GameFundingSource[];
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
      <div className="w-[42px] h-[42px] rounded-xl bg-[#009339] text-white font-heading font-black text-[10px] grid place-items-center shrink-0">
        U-LET
      </div>
    );
  }
  if (code === "GOPAY") {
    return (
      <div className="w-[42px] h-[42px] rounded-xl bg-[#00AED6] text-white font-heading font-black text-[11px] grid place-items-center shrink-0">
        GP
      </div>
    );
  }
  if (code === "OVO") {
    return (
      <div className="w-[42px] h-[42px] rounded-xl bg-[#4C3494] text-white font-heading font-black text-[11px] grid place-items-center shrink-0">
        OVO
      </div>
    );
  }
  if (code === "DANA") {
    return (
      <div className="w-[42px] h-[42px] rounded-xl bg-[#118EEA] text-white font-heading font-black text-[10px] grid place-items-center shrink-0">
        DANA
      </div>
    );
  }
  if (code === "SHOPEEPAY" || code === "SHOPEE") {
    return (
      <div className="w-[42px] h-[42px] rounded-xl bg-[#EE4D2D] text-white font-heading font-black text-[10px] grid place-items-center shrink-0">
        SPay
      </div>
    );
  }
  return (
    <div className="w-[42px] h-[42px] rounded-xl bg-[#eaf1ec] text-[#022f3a] font-heading font-black text-xs grid place-items-center shrink-0">
      {name.slice(0, 3).toUpperCase()}
    </div>
  );
};

export const Step3GameFunding: React.FC<Step3GameFundingProps> = ({
  totalDue,
  sources,
  selectedSourceId,
  onSelectSource,
}) => {
  return (
    <div className="space-y-4">
      {/* Total Pembayaran Card (#009339 sesuai WF 17) */}
      <div className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-2xl bg-[#009339] text-white shadow-[0_8px_18px_rgba(0,147,57,0.14)]">
        <span className="text-xs font-semibold text-[#e7f6eb]">
          Total Pembayaran
        </span>
        <strong className="text-lg font-heading font-extrabold text-white whitespace-nowrap">
          {formatRupiah(totalDue)}
        </strong>
      </div>

      {/* Pilihan Sumber Dana Tunggal */}
      <div className="space-y-2.5">
        <div>
          <h3 className="text-sm font-heading font-extrabold text-[#123d43]">
            Pilih Sumber Dana
          </h3>
          <p className="text-[11px] text-[#788d84]">
            Satu sumber dana digunakan untuk transaksi top up game ini.
          </p>
        </div>

        <div className="grid gap-2.5" role="radiogroup" aria-label="Sumber Dana">
          {sources.map((src) => {
            const enough = src.balance >= totalDue;
            const checked = selectedSourceId === src.id;

            return (
              <label
                key={src.id}
                className={`flex items-center gap-3 p-3 rounded-2xl border transition-all ${
                  !enough
                    ? "border-[#e6ece7] bg-[#f8faf8] opacity-55 cursor-not-allowed"
                    : checked
                    ? "border-[#8dce7c] bg-[#f8fcf5] ring-1 ring-[#c6e8bd] cursor-pointer"
                    : "border-[#e0e9e2] bg-white hover:border-[#b8dcb0] hover:shadow-xs cursor-pointer"
                }`}
              >
                <SourceTileLogo logoCode={src.logoCode} name={src.name} />
                <div className="min-w-0 flex-1">
                  <strong className="block text-xs font-heading font-extrabold text-[#173f44] truncate">
                    {src.name}
                  </strong>
                  <small className="block text-[10px] text-[#7a8d85] mt-0.5 truncate">
                    {src.account}
                    {!enough && " · Saldo tidak mencukupi"}
                  </small>
                </div>
                <span className="text-xs font-bold text-[#3f5d55] whitespace-nowrap">
                  {formatRupiah(src.balance)}
                </span>
                <input
                  type="radio"
                  name="game-funding-source"
                  value={src.id}
                  checked={checked}
                  disabled={!enough}
                  onChange={() => enough && onSelectSource(src.id)}
                  className="w-4.5 h-4.5 accent-[#009339] shrink-0 disabled:cursor-not-allowed"
                />
              </label>
            );
          })}
        </div>
      </div>
    </div>
  );
};
