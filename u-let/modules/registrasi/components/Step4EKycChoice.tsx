"use client";

import React, { useState } from "react";
import { ShieldAlert, ShieldCheck, ArrowRight, CheckCircle2 } from "lucide-react";
import { UletLoader } from "@/components/brand";

interface Step4EKycChoiceProps {
  onChooseKyc: (choice: "now" | "later") => void;
  isLoading: boolean;
  errorMessage?: string | null;
}

export default function Step4EKycChoice({
  onChooseKyc,
  isLoading,
  errorMessage,
}: Step4EKycChoiceProps) {
  const [selectedOption, setSelectedOption] = useState<"now" | "later">("now");

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div>
        <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase block mb-1">
          LANGKAH 04 · VERIFIKASI IDENTITAS
        </span>
        <h1 className="font-heading font-black text-2xl sm:text-3xl text-[#022f3a] mb-2">
          Lengkapi verifikasi KTP
        </h1>
        <p className="text-xs sm:text-sm text-[#7c9091] leading-relaxed">
          Verifikasi identitas membuka limit saldo dan transaksi yang lebih tinggi.
        </p>
      </div>

      {/* Error message */}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {errorMessage}
        </div>
      )}

      {/* Two Status Option Cards */}
      <div className="space-y-3.5">
        {/* Card 1: Akun Belum Terverifikasi */}
        <div
          onClick={() => setSelectedOption("later")}
          className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer relative ${
            selectedOption === "later"
              ? "border-[#428696] bg-[#f2f8f9] shadow-md ring-2 ring-[#428696]/20"
              : "border-[#dce8de] bg-[#fbfdf9] hover:bg-[#f6faf4]"
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                selectedOption === "later"
                  ? "bg-[#428696] text-white"
                  : "bg-[#e1eff0] text-[#286674]"
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="font-heading font-extrabold text-sm sm:text-base text-[#022f3a]">
                  Akun belum terverifikasi
                </h3>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-[#edf1ed] text-[#556968]">
                  Standar
                </span>
              </div>
              <p className="text-xs text-[#6e8386] leading-relaxed">
                Limit akumulasi saldo &amp; transaksi hingga{" "}
                <strong className="text-[#022f3a] font-bold">Rp 2.000.000</strong>.
              </p>
            </div>
          </div>
        </div>

        {/* Card 2: Akun Terverifikasi (Rekomendasi) */}
        <div
          onClick={() => setSelectedOption("now")}
          className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer relative ${
            selectedOption === "now"
              ? "border-[#009339] bg-[#eef8eb] shadow-md ring-2 ring-[#7ed957]/30"
              : "border-[#dce8de] bg-[#fbfdf9] hover:bg-[#f6faf4]"
          }`}
        >
          <div className="flex items-start gap-3.5">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                selectedOption === "now"
                  ? "bg-[#009339] text-white"
                  : "bg-[#e1f6d8] text-[#1e783a]"
              }`}
            >
              <ShieldCheck className="w-5 h-5" />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="font-heading font-extrabold text-sm sm:text-base text-[#022f3a]">
                  Akun terverifikasi (e-KYC)
                </h3>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-[#dff5d6] text-[#196b34] flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3 text-[#009339]" />
                  <span>Rekomendasi</span>
                </span>
              </div>
              <p className="text-xs text-[#526f59] leading-relaxed">
                Limit hingga{" "}
                <strong className="text-[#022f3a] font-bold">Rp 20.000.000</strong> dan akses fitur
                transaksi penuh (agregasi multi-wallet &amp; transfer lintas provider).
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CTA Actions */}
      <div className="space-y-3 pt-3">
        <button
          type="button"
          disabled={isLoading}
          onClick={() => onChooseKyc("now")}
          className="w-full py-3.5 px-6 rounded-xl bg-[#7ed957] text-[#022f3a] text-sm font-extrabold hover:bg-[#6ecb47] hover:shadow-lg hover:shadow-[#7ed957]/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-98 shadow-sm"
        >
          {isLoading ? (
            <UletLoader
              variant="inline"
              size="sm"
              tone="on-primary"
              label="Memproses Verifikasi..."
            />
          ) : (
            <>
              <span>Verifikasi sekarang</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </>
          )}
        </button>

        <button
          type="button"
          disabled={isLoading}
          onClick={() => onChooseKyc("later")}
          className="w-full py-3 px-6 rounded-xl border border-[#cdded1] bg-white text-[#526a6d] hover:text-[#022f3a] hover:bg-[#f8fcf5] text-xs sm:text-sm font-bold transition-all cursor-pointer active:scale-98"
        >
          Nanti saja
        </button>
      </div>

      {/* Keterangan tambahan */}
      <p className="text-center text-[11px] text-[#86999b]">
        Kamu bisa menyelesaikan verifikasi kapan saja dari Dashboard.
      </p>
    </div>
  );
}
