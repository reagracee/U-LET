"use client";

import React from "react";

interface AkunTertautLiquidityCardProps {
  totalLikuiditas: number;
  akunAktif: number;
  terakhirSinkron: string;
  hiddenBalance: boolean;
  onTogglePrivacy: () => void;
}

export const AkunTertautLiquidityCard: React.FC<AkunTertautLiquidityCardProps> = ({
  totalLikuiditas,
  akunAktif,
  terakhirSinkron,
  hiddenBalance,
  onTogglePrivacy,
}) => {
  const formattedRupiah = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(totalLikuiditas);

  return (
    <div className="space-y-3.5 mb-6">
      {/* Card Utama Total Likuiditas Teragregasi (WF 7 Section 1) */}
      <section
        aria-label="Total Likuiditas Teragregasi"
        className="relative overflow-hidden rounded-[22px] p-6 sm:p-7 text-white bg-gradient-to-r from-[#052f3a] via-[#07525a] to-[#0b665a] shadow-[0_18px_38px_rgba(2,47,58,0.15)] isolate"
      >
        {/* Background textures and concentric rings */}
        <div
          className="absolute inset-0 pointer-events-none opacity-20 -z-10"
          style={{
            backgroundImage: "radial-gradient(rgba(255,255,255,0.4) 0.8px, transparent 0.8px)",
            backgroundSize: "14px 14px",
          }}
        />
        <div className="absolute -right-14 -bottom-24 w-[280px] h-[280px] rounded-full border border-[#adf28f]/20 shadow-[0_0_0_24px_rgba(173,242,143,0.035),0_0_0_50px_rgba(173,242,143,0.025)] pointer-events-none" />

        <div className="relative z-10 flex flex-col justify-between min-h-[140px]">
          {/* Top Label & Eye Mask Toggle */}
          <div className="flex items-center justify-between gap-4">
            <span className="text-[10px] sm:text-xs tracking-[0.16em] font-extrabold text-[#b8d9d0] uppercase">
              TOTAL LIKUIDITAS TERAGREGASI
            </span>
            <button
              type="button"
              onClick={onTogglePrivacy}
              aria-pressed={hiddenBalance}
              className="bg-white/10 hover:bg-white/15 border border-white/20 rounded-xl text-[#e8f4eb] py-1.5 px-3 text-[11px] font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                {hiddenBalance ? (
                  <>
                    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                    <line x1="2" x2="22" y1="2" y2="22" />
                  </>
                ) : (
                  <>
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </>
                )}
              </svg>
              <span>{hiddenBalance ? "Tampilkan" : "Sembunyikan"}</span>
            </button>
          </div>

          {/* Nominal Saldo */}
          <div className="my-2.5">
            <div className="font-heading font-extrabold text-3xl sm:text-4xl tracking-tight text-white">
              {hiddenBalance ? "••••••••••" : formattedRupiah}
            </div>
            <p className="text-xs text-[#bdd7d0] mt-1.5">
              Konsolidasi saldo otomatis dari seluruh akun yang terhubung ke U-LET.
            </p>
          </div>
        </div>
      </section>

      {/* 2 Metric Cards Sejajar di Bawah Total Saldo (WF 7 Section 1) */}
      <div className="grid grid-cols-2 gap-3.5">
        <div className="p-4 rounded-2xl bg-white border border-[#dce8de] shadow-[0_5px_18px_rgba(2,47,58,0.035)] flex flex-col justify-between">
          <small className="text-[#71858a] text-[11px] font-medium">Akun Aktif</small>
          <strong className="block font-heading text-2xl font-extrabold text-[#022f3a] my-1">
            {akunAktif}
          </strong>
          <span className="text-[10px] text-[#829395]">Seluruh sumber dana yang terhubung</span>
        </div>

        <div className="p-4 rounded-2xl bg-white border border-[#dce8de] shadow-[0_5px_18px_rgba(2,47,58,0.035)] flex flex-col justify-between">
          <small className="text-[#71858a] text-[11px] font-medium">Terakhir Sinkron</small>
          <strong className="block font-heading text-2xl font-extrabold text-[#022f3a] my-1">
            {terakhirSinkron}
          </strong>
          <span className="text-[10px] text-[#829395]">Waktu pembaruan data paling baru</span>
        </div>
      </div>
    </div>
  );
};
