"use client";

import React from "react";
import { ConnectedEwalletItem } from "../types";

interface HeroLiquidityCardProps {
  totalSaldo: number;
  modePrivasi: boolean;
  onTogglePrivasi: () => void;
  ewallets: ConnectedEwalletItem[];
  onOpenTopUp: () => void;
  onOpenTransfer: () => void;
  onOpenVault: () => void;
  isSyncing: boolean;
}

export const HeroLiquidityCard: React.FC<HeroLiquidityCardProps> = ({
  totalSaldo,
  modePrivasi,
  onTogglePrivasi,
  ewallets,
  onOpenTopUp,
  onOpenTransfer,
  onOpenVault,
  isSyncing,
}) => {
  const activeCount = ewallets.filter((e) => e.statusKoneksi === "CONNECTED").length;

  const formattedSaldo = modePrivasi
    ? "Rp ••••••••"
    : `Rp ${totalSaldo.toLocaleString("id-ID")}`;

  return (
    <section className="relative overflow-hidden rounded-3xl p-6 sm:p-7 bg-gradient-to-br from-[#063941] via-[#075453] to-[#08725a] text-white shadow-xl shadow-[#023d41]/20">
      {/* Background radial art */}
      <div
        className="absolute -right-24 -top-36 w-96 h-96 rounded-full border border-white/10 pointer-events-none"
        style={{
          boxShadow: "0 0 0 26px rgba(255,255,255,0.025), 0 0 0 52px rgba(255,255,255,0.02)",
        }}
      />
      <div className="absolute right-20 -bottom-20 w-60 h-40 bg-gradient-to-tr from-[#7ed957]/30 to-transparent rounded-full blur-xl pointer-events-none" />

      {/* Card Content */}
      <div className="relative z-10 flex flex-col min-h-[195px] justify-between">
        {/* Top Header: Label & Eye Toggle Masking (AC-03) */}
        <div className="flex items-center justify-between gap-4">
          <span className="text-[10px] tracking-[0.16em] uppercase text-[#b5d4cc] font-extrabold">
            TOTAL LIKUIDITAS TERAGREGASI
          </span>

          <button
            type="button"
            onClick={onTogglePrivasi}
            aria-label={modePrivasi ? "Tampilkan saldo" : "Sembunyikan saldo"}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-semibold text-[#e8f4eb] transition-all cursor-pointer backdrop-blur-xs"
          >
            {modePrivasi ? (
              <>
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-3.1 3.8M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7a10.5 10.5 0 0 0 4-.8" />
                </svg>
                <span>Tampilkan saldo</span>
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                <span>Sembunyikan saldo</span>
              </>
            )}
          </button>
        </div>

        {/* Balance Display (AC-02, BR-01) */}
        <div className="my-3">
          <div className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[40px] tracking-tight leading-none">
            {formattedSaldo}
          </div>
          <div className="text-[11px] text-[#b4d2cb] mt-2 flex items-center gap-2">
            <span>Akumulasi {activeCount} akun terhubung</span>
            <span>·</span>
            <span className="flex items-center gap-1">
              {isSyncing && (
                <svg className="animate-spin w-3 h-3 text-[#7ed957]" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
              )}
              sinkron terakhir baru saja
            </span>
          </div>
        </div>

        {/* Quick Actions Bar (AC-04, AC-05, AC-07) */}
        <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-white/10">
          {/* Top Up Button */}
          <button
            type="button"
            onClick={onOpenTopUp}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-bold transition-all shadow-md shadow-[#7ed957]/20 active:scale-95"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M12 5v14M5 12h14" />
            </svg>
            <span>Top Up</span>
          </button>

          {/* Transfer Button */}
          <button
            type="button"
            onClick={onOpenTransfer}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold transition-all active:scale-95"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m22 2-7 20-4-9-9-4Z" />
              <path d="M22 2 11 13" />
            </svg>
            <span>Transfer</span>
          </button>

          {/* Akun Tertaut Quick Card Button */}
          <button
            type="button"
            onClick={onOpenVault}
            className="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-left transition-all sm:ml-auto"
          >
            <svg className="w-4 h-4 text-[#7ed957] flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect height="15" rx="2" width="18" x="3" y="5" />
              <path d="M3 8h18M16 14h2M7 5V3h10v2" />
            </svg>
            <div>
              <b className="block text-xs font-bold leading-tight">Akun Tertaut</b>
              <small className="block text-[9px] text-[#c4ddd4]">
                {activeCount} akun aktif · kelola &amp; pantau
              </small>
            </div>
          </button>
        </div>
      </div>
    </section>
  );
};

export default HeroLiquidityCard;
