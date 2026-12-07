"use client";

import React, { useState } from "react";
import { ArrowRight, MapPin, QrCode, Store } from "lucide-react";
import { QrisMerchantPayload } from "../types";

interface QrisStep0AmountProps {
  merchant: QrisMerchantPayload;
  initialAmount?: number;
  onCancel: () => void;
  onProceed: (amount: number) => void;
}

const QUICK_NOMINALS = [20000, 50000, 100000, 200000, 500000];

export function QrisStep0Amount({
  merchant,
  initialAmount = 0,
  onCancel,
  onProceed,
}: QrisStep0AmountProps) {
  const [amountInput, setAmountInput] = useState<string>(
    initialAmount > 0 ? String(Math.round(initialAmount)) : ""
  );
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const numericAmount = amountInput ? parseInt(amountInput, 10) : 0;

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const cleaned = e.target.value.replace(/\D/g, "").slice(0, 10);
    setAmountInput(cleaned);
    setErrorMsg(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!numericAmount || numericAmount < 1000) {
      setErrorMsg("Masukkan nominal pembayaran QRIS minimal Rp1.000.");
      return;
    }
    onProceed(numericAmount);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* 1. Card Penerima QRIS (gaya topup-account-card dari MU 10_Top Up.html) */}
      <section
        aria-label="Informasi penerima QRIS"
        className="rounded-2xl border border-[#deeadf] bg-gradient-to-r from-[#fbfef9] to-[#f2f9ef] p-4 sm:p-5 shadow-xs space-y-3"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white border border-[#e3efe5] flex items-center justify-center text-[#009339] shadow-xs shrink-0">
              <Store className="w-5.5 h-5.5" strokeWidth={2} />
            </div>
            <div className="min-w-0">
              <small className="block text-[10px] font-extrabold tracking-[0.12em] text-[#6d8a7f] uppercase">
                PENERIMA QRIS
              </small>
              <b className="block font-heading font-extrabold text-base text-[#022f3a] truncate mt-0.5">
                {merchant.merchantName}
              </b>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5c7874] mt-0.5">
                <MapPin className="w-3 h-3 text-[#009339] shrink-0" />
                <span>
                  {merchant.acquirer || "QRIS National"} ·{" "}
                  {merchant.city || "Indonesia"}
                </span>
              </span>
            </div>
          </div>

          <div className="text-right shrink-0">
            <small className="block text-[10px] font-extrabold tracking-[0.1em] text-[#6d8a7f] uppercase">
              NMID
            </small>
            <strong className="block font-mono text-xs font-bold text-[#1c6d3b] mt-0.5">
              {merchant.nmid}
            </strong>
          </div>
        </div>

        {/* Detail Tambahan yang Dibaca dari Kode QR */}
        {merchant.rawPayload && (
          <div className="flex items-center gap-2 rounded-xl border border-[#e2ede3] bg-white/85 px-3 py-2 text-[11px] text-[#4e6b65]">
            <QrCode className="w-3.5 h-3.5 text-[#009339] shrink-0" />
            <span className="truncate font-mono text-[10px] text-[#355652]">
              QR Terbaca: {merchant.rawPayload}
            </span>
          </div>
        )}
      </section>

      {/* 2. Form Nominal Pembayaran (sesuai MU 10_Top Up.html) */}
      <div className="space-y-3">
        <div>
          <label
            htmlFor="qris-amount-input"
            className="block text-xs font-bold text-[#244b50] mb-2"
          >
            Nominal Pembayaran
          </label>
          <div className="relative flex items-center">
            <span className="absolute left-3.5 text-sm font-bold text-[#67807d]">
              Rp
            </span>
            <input
              id="qris-amount-input"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              autoFocus
              value={numericAmount > 0 ? numericAmount.toLocaleString("id-ID") : ""}
              onChange={handleAmountChange}
              placeholder="Contoh: 50.000"
              className="w-full h-12 pl-11 pr-4 rounded-xl border border-[#d8e5dd] bg-white text-base font-bold text-[#173e44] outline-none focus:border-[#75c85c] focus:ring-3 focus:ring-[#7ed957]/20 transition placeholder:text-[#9badaa] placeholder:font-normal"
            />
          </div>
          <p className="text-[11px] text-[#788e8b] mt-1.5 leading-relaxed">
            Masukkan nominal pembayaran QRIS untuk{" "}
            <strong className="text-[#022f3a]">{merchant.merchantName}</strong>.
          </p>
        </div>

        {/* Quick Amount Chips sesuai MU 10 */}
        <div className="flex flex-wrap gap-2 pt-0.5">
          {QUICK_NOMINALS.map((val) => (
            <button
              key={val}
              type="button"
              onClick={() => {
                setAmountInput(String(val));
                setErrorMsg(null);
              }}
              className={`py-1.5 px-3 rounded-xl text-xs font-bold border transition cursor-pointer ${
                numericAmount === val
                  ? "border-[#7ed957] bg-[#f2faed] text-[#009339]"
                  : "border-[#e0eae0] bg-white text-[#587376] hover:bg-[#fbfdf9] hover:border-[#b8d8be]"
              }`}
            >
              Rp{val.toLocaleString("id-ID")}
            </button>
          ))}
        </div>

        {errorMsg && (
          <p className="text-xs font-semibold text-[#c94a4a]" role="alert">
            {errorMsg}
          </p>
        )}
      </div>

      {/* 3. Footer Actions */}
      <div className="pt-4 border-t border-[#edf2ee] flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[44px] px-5 rounded-xl border border-[#d7e4dc] bg-white text-xs font-bold text-[#59716c] hover:bg-[#f7fbf6] transition cursor-pointer"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={!numericAmount || numericAmount < 1000}
          className="min-h-[44px] px-6 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#163d28] text-xs font-extrabold shadow-md shadow-[#7ed957]/25 inline-flex items-center gap-2 transition disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>Lanjutkan Pembayaran</span>
          <ArrowRight className="w-4 h-4" strokeWidth={2.3} />
        </button>
      </div>
    </form>
  );
}
