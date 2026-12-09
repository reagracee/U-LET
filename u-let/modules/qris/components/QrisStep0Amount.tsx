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

function getScanMethodLabel(method?: string): string {
  if (method === "LIVE_CAMERA") return "Kamera Langsung";
  if (method === "GALLERY_UPLOAD") return "Unggah Gambar QR";
  return "Scan Demo QRIS";
}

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
    <form onSubmit={handleSubmit} className="space-y-5 animate-fadeIn">
      {/* 1. Card Penerima QRIS (mengikuti tampilan .topup-account-card dari MU 10_Top Up.html) */}
      <section
        aria-label="Informasi penerima QRIS"
        className="rounded-2xl border border-[#deeadf] bg-gradient-to-r from-[#fbfef9] to-[#f2f9ef] p-4 sm:p-5 shadow-sm space-y-3"
      >
        <div className="flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-12 h-12 rounded-2xl bg-white border border-[#edf3ee] flex items-center justify-center text-[#009339] shadow-xs shrink-0">
              <Store className="w-5.5 h-5.5" strokeWidth={2} />
            </div>
            <div className="flex flex-col min-w-0">
              <small className="text-[10px] font-extrabold tracking-wider text-[#769087] uppercase">
                PENERIMA QRIS
              </small>
              <b className="font-heading font-extrabold text-base text-[#022f3a] truncate">
                {merchant.merchantName}
              </b>
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#5c7874] mt-0.5 truncate">
                <MapPin className="w-3 h-3 text-[#009339] shrink-0" />
                <span>
                  {merchant.acquirer || "QRIS National"} ·{" "}
                  {merchant.city || "Indonesia"}
                </span>
              </span>
            </div>
          </div>

          <div className="text-right flex flex-col gap-0.5 min-w-0 shrink-0">
            <small className="text-[10px] font-extrabold tracking-wider text-[#769087] uppercase">
              NMID
            </small>
            <strong className="font-heading font-extrabold text-sm sm:text-base text-[#1c6d3b]">
              {merchant.nmid}
            </strong>
          </div>
        </div>

        {/* Rincian Data Terbaca dari Kode QR */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 rounded-xl border border-[#e2ede3] bg-white/85 px-3 py-2.5 text-[11px]">
          <div className="min-w-0">
            <small className="block text-[9.5px] font-bold uppercase tracking-wider text-[#7a928c]">
              PENYEDIA QRIS
            </small>
            <b className="block font-semibold text-[#022f3a] truncate mt-0.5">
              {merchant.acquirer || "QRIS National"}
            </b>
          </div>
          <div className="min-w-0">
            <small className="block text-[9.5px] font-bold uppercase tracking-wider text-[#7a928c]">
              LOKASI
            </small>
            <b className="block font-semibold text-[#022f3a] truncate mt-0.5">
              {merchant.city || "Indonesia"}
            </b>
          </div>
          <div className="col-span-2 sm:col-span-1 min-w-0">
            <small className="block text-[9.5px] font-bold uppercase tracking-wider text-[#7a928c]">
              METODE PINDAI
            </small>
            <b className="block font-semibold text-[#009339] truncate mt-0.5">
              {getScanMethodLabel(merchant.metodePemindaian)}
            </b>
          </div>
        </div>

        {merchant.rawPayload && (
          <div className="flex items-center gap-2 rounded-xl border border-[#e2ede3] bg-white/85 px-3 py-2 text-[11px] text-[#4e6b65]">
            <QrCode className="w-3.5 h-3.5 text-[#009339] shrink-0" />
            <span className="truncate font-mono text-[10px] text-[#355652]">
              Payload QR: {merchant.rawPayload}
            </span>
          </div>
        )}
      </section>

      {/* 2. Form Nominal Pembayaran (mengikuti MU 10_Top Up.html) */}
      <div className="space-y-3">
        <div>
          <label
            htmlFor="qris-amount-input"
            className="block text-xs font-bold text-[#244b50] mb-2"
          >
            Nominal Pembayaran QRIS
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
              spellCheck={false}
              autoFocus
              value={numericAmount > 0 ? numericAmount.toLocaleString("id-ID") : ""}
              onChange={handleAmountChange}
              placeholder="Contoh: 50000"
              className="w-full h-12 pl-11 pr-4 rounded-xl border border-[#d8e5dd] bg-white text-base font-bold text-[#173e44] outline-none focus:border-[#75c85c] focus:ring-3 focus:ring-[#7ed957]/20 transition placeholder:text-[#9badaa] placeholder:font-normal"
            />
          </div>
          <p className="text-[11px] text-[#829592] mt-1.5 leading-relaxed">
            {merchant.hasEmbeddedAmount && merchant.billAmount > 0
              ? `Nominal Rp${merchant.billAmount.toLocaleString("id-ID")} terbaca dari QR dan dapat kamu sesuaikan.`
              : `Masukkan nominal yang ingin kamu bayarkan ke ${merchant.merchantName}.`}
          </p>
        </div>

        {/* Quick Amount Chips */}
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

      {/* 3. Footer Actions 50:50 (persis gaya .footer-actions di MU 10_Top Up.html) */}
      <div className="pt-4 border-t border-[#edf2ee] grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onCancel}
          className="w-full min-h-[48px] px-4 rounded-xl border border-[#d6e7d0] bg-[#edf5e9] text-[13px] font-bold text-[#185b3e] hover:bg-[#e3f1dc] transition cursor-pointer"
        >
          Kembali
        </button>
        <button
          type="submit"
          className="w-full min-h-[48px] px-4 rounded-xl bg-[#7ed957] hover:bg-[#8ce36b] text-[#022f3a] text-[13px] font-bold flex items-center justify-center gap-2 transition shadow-sm shadow-[#7ed957]/25 cursor-pointer"
        >
          <span>Lanjut Pembayaran QRIS</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </form>
  );
}
