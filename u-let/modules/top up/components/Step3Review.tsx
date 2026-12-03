"use client";

import React, { useEffect, useState } from "react";
import { FundingBreakdownItem, FundingMode } from "../types";

interface Step3ReviewProps {
  amount: number;
  userPhone: string;
  mode: FundingMode;
  fundingBreakdown: FundingBreakdownItem[];
  onBack: () => void;
  onProceed: () => void;
}

export const Step3Review: React.FC<Step3ReviewProps> = ({
  amount,
  userPhone,
  mode,
  fundingBreakdown,
  onBack,
  onProceed,
}) => {
  const formattedAmount = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

  const [formattedDate, setFormattedDate] = useState<string>("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setFormattedDate(
        new Intl.DateTimeFormat("id-ID", {
          dateStyle: "long",
          timeStyle: "short",
          timeZone: "Asia/Jakarta",
        }).format(new Date()) + " WIB"
      );
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Title */}
      <div className="review-page-title">
        <h2 className="font-heading font-extrabold text-lg text-[#022f3a]">
          Ringkasan Transaksi
        </h2>
        <p className="text-xs text-[#718681]">
          Periksa kembali rincian pengisian saldo U-LET sebelum melakukan konfirmasi PIN.
        </p>
      </div>

      {/* Card Nominal Transaksi (WF 10) */}
      <div className="review-amount p-5 rounded-2xl bg-gradient-to-br from-[#073d44] via-[#074b4a] to-[#085a50] text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 top-0 w-36 h-36 bg-[#7ed957]/15 rounded-full blur-2xl pointer-events-none" />
        <small className="block text-[10px] tracking-wider uppercase font-bold text-[#b4d6cb]">
          NOMINAL TRANSAKSI
        </small>
        <strong className="block font-heading font-black text-2xl sm:text-3xl text-[#d4f6bd] my-1">
          {formattedAmount}
        </strong>
        <span className="block text-xs text-[#c5ded5]">{formattedDate}</span>
      </div>

      {/* Card Detail Transaksi (WF 10) */}
      <section className="review-card p-5 rounded-2xl border border-[#e1ebe4] bg-white shadow-xs space-y-3">
        <div className="review-line flex items-center justify-between py-1.5 border-b border-[#f0f3f0] text-xs">
          <span className="text-[#7d908b]">Jenis Transaksi</span>
          <b className="font-bold text-[#21484c]">Top Up U-LET</b>
        </div>

        <div className="review-line flex items-center justify-between py-1.5 border-b border-[#f0f3f0] text-xs">
          <span className="text-[#7d908b]">Tujuan</span>
          <b className="font-bold text-[#21484c]">U-LET</b>
        </div>

        <div className="review-line flex items-center justify-between py-1.5 border-b border-[#f0f3f0] text-xs">
          <span className="text-[#7d908b]">Nomor telepon / ID U-LET</span>
          <b className="font-bold text-[#21484c]">{userPhone}</b>
        </div>

        <div className="review-line flex items-center justify-between py-1.5 border-b border-[#f0f3f0] text-xs">
          <span className="text-[#7d908b]">Kategori Transaksi</span>
          <b className="font-bold text-[#21484c]">Lainnya</b>
        </div>

        <div className="review-line flex items-center justify-between py-1.5 border-b border-[#f0f3f0] text-xs">
          <span className="text-[#7d908b]">Keterangan</span>
          <b className="font-bold text-[#21484c]">-</b>
        </div>

        {/* Sumber Dana Breakdown (WF 10: Indented) */}
        <div className="review-line py-1.5 text-xs">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[#7d908b]">Sumber Dana</span>
            <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#eff8eb] text-[#2f8343]">
              {mode === "single" ? "Single Source" : "Multi-Payment"}
            </span>
          </div>

          <div className="review-funding-list ml-3 pl-3 border-l-2 border-[#8bcf78]/40 space-y-1.5 pt-1">
            {fundingBreakdown.map((item, idx) => (
              <div
                key={idx}
                className="review-funding-item flex items-center justify-between text-xs"
              >
                <span className="font-medium text-[#496669] flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009339]" />
                  {item.name}
                </span>
                <b className="font-bold text-[#21484c]">
                  Rp{item.amount.toLocaleString("id-ID")}
                </b>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer Actions */}
      <div className="panel-footer pt-4 border-t border-[#edf2ee] flex items-center justify-between gap-3 mt-6">
        <button
          type="button"
          onClick={onBack}
          className="btn btn-outline min-h-[44px] px-5 rounded-xl border border-[#d7e4dc] bg-white text-xs font-bold text-[#59716c] hover:bg-[#f7fbf6] transition-all cursor-pointer"
        >
          Kembali
        </button>
        <button
          type="button"
          onClick={onProceed}
          className="btn btn-primary min-h-[44px] px-6 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#163d28] text-xs font-bold shadow-md shadow-[#7ed957]/20 flex items-center gap-2 transition-all cursor-pointer"
        >
          <span>Lanjutkan</span>
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
};
