"use client";

import React from "react";
import { BrandIcon } from "@/components/brand";

interface Step1DetailProps {
  currentBalance: number;
  amount: number | string;
  setAmount: (val: number | string) => void;
  onCancel: () => void;
  onProceed: () => void;
  showToast: (msg: string) => void;
}

export const Step1Detail: React.FC<Step1DetailProps> = ({
  currentBalance,
  amount,
  setAmount,
  onCancel,
  onProceed,
  showToast,
}) => {
  const formattedBalance = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(currentBalance);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Hanya angka
    const clean = e.target.value.replace(/\D/g, "");
    setAmount(clean);
  };

  const handleQuickAmount = (val: number) => {
    setAmount(val);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amount);
    if (!num || num <= 0) {
      showToast("Masukkan nominal Top Up lebih dari Rp0.");
      return;
    }
    onProceed();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 animate-fadeIn">
      {/* Section 1: Wallet Tujuan U-LET (WF 10) */}
      <section
        className="topup-account-card flex items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl border border-[#deeadf] bg-gradient-to-r from-[#fbfef9] to-[#f2f9ef] shadow-sm"
        aria-label="Wallet tujuan U-LET"
      >
        <div className="topup-account-identity flex items-center gap-3 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-white border border-[#edf3ee] flex items-center justify-center p-2 shadow-xs flex-shrink-0">
            <BrandIcon className="w-full h-full object-contain" />
          </div>
          <div className="topup-account-name flex flex-col min-w-0">
            <small className="text-[10px] font-extrabold tracking-wider text-[#769087] uppercase">
              WALLET TUJUAN
            </small>
            <b className="font-heading font-extrabold text-base text-[#022f3a]">
              U-LET
            </b>
          </div>
        </div>

        <div className="topup-account-balance text-right flex flex-col gap-0.5 min-w-0 flex-shrink-0">
          <small className="text-[10px] font-extrabold tracking-wider text-[#769087] uppercase">
            Saldo saat ini
          </small>
          <strong className="font-heading font-extrabold text-base sm:text-lg text-[#1c6d3b]">
            {formattedBalance}
          </strong>
        </div>
      </section>

      {/* Section 2: Form Nominal Top Up (WF 10) */}
      <div className="form-grid topup-form-grid space-y-3">
        <div className="field full">
          <label
            htmlFor="amount"
            className="block text-xs font-bold text-[#244b50] mb-2"
          >
            Nominal Top Up
          </label>
          <div className="input-prefix relative flex items-center">
            <span className="absolute left-3.5 text-sm font-bold text-[#67807d]">
              Rp
            </span>
            <input
              id="amount"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              value={amount ? Number(amount).toLocaleString("id-ID") : ""}
              onChange={handleAmountChange}
              placeholder="Contoh: 50000"
              className="w-full h-12 pl-11 pr-4 rounded-xl border border-[#d8e5dd] bg-white text-base font-bold text-[#173e44] outline-none focus:border-[#75c85c] focus:ring-2 focus:ring-[#7ed957]/20 transition-all placeholder:text-[#9badaa] placeholder:font-normal"
            />
          </div>
          <p className="help text-[11px] text-[#829592] mt-1.5 leading-relaxed">
            Masukkan nominal yang ingin kamu tambahkan ke saldo U-LET.
          </p>
        </div>

        {/* Quick Amount Chips */}
        <div className="quick-chips flex flex-wrap gap-2 pt-1">
          {[20000, 50000, 100000, 200000, 500000].map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => handleQuickAmount(val)}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                Number(amount) === val
                  ? "border-[#7ed957] bg-[#f2faed] text-[#009339]"
                  : "border-[#e0eae0] bg-white text-[#587376] hover:bg-[#fbfdf9] hover:border-[#b8d8be]"
              }`}
            >
              Rp{val.toLocaleString("id-ID")}
            </button>
          ))}
        </div>
      </div>

      {/* Footer / Action Area (WF 10) */}
      <div className="panel-footer pt-4 border-t border-[#edf2ee] flex items-center justify-end gap-3 mt-6">
        <button
          type="button"
          onClick={onCancel}
          className="btn btn-outline min-h-[44px] px-5 rounded-xl border border-[#d7e4dc] bg-white text-xs font-bold text-[#59716c] hover:bg-[#f7fbf6] transition-all cursor-pointer"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={!amount || Number(amount) <= 0}
          className="btn btn-primary min-h-[44px] px-6 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#163d28] text-xs font-bold shadow-md shadow-[#7ed957]/20 flex items-center gap-2 transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>Pilih Sumber Pembayaran</span>
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </form>
  );
};
