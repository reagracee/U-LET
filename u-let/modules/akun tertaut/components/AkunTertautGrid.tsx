"use client";

import React from "react";
import { ConnectedAccountItem } from "../types";
import { ProviderLogo } from "@/components/brand";

interface AkunTertautGridProps {
  accounts: ConnectedAccountItem[];
  totalLikuiditas: number;
  hiddenBalance: boolean;
  onOpenAddProvider: () => void;
  onManageAccount: (account: ConnectedAccountItem) => void;
  onPriorityClick: () => void;
}

// Logo or Monogram Brand Icon Helper using unified ProviderLogo
export const ProviderIconBadge: React.FC<{ id: string; name: string; size?: "sm" | "md" | "lg" }> = ({
  id,
  name,
  size = "md",
}) => {
  return <ProviderLogo id={id} name={name} size={size} />;
};

export const AkunTertautGrid: React.FC<AkunTertautGridProps> = ({
  accounts,
  totalLikuiditas,
  hiddenBalance,
  onOpenAddProvider,
  onManageAccount,
  onPriorityClick,
}) => {
  return (
    <section aria-label="Semua Sumber Dana" className="space-y-4 mb-8">
      {/* Header Section (WF 7 Section 2) */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="font-heading font-bold text-lg sm:text-xl text-[#022f3a] tracking-tight">
            Semua Sumber Dana
          </h2>
          <p className="text-xs text-[#71858a] mt-0.5">
            Kelola dompet digital dan rekening bank yang terhubung.
          </p>
        </div>
        <div className="bg-[#e1f6d8] text-[#1e783a] border border-[#c3e7b5] font-extrabold text-[11px] px-3 py-1 rounded-full flex items-center gap-1.5 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-[#009339]" />
          <span>{accounts.length} TERHUBUNG</span>
        </div>
      </div>

      {/* Aksi Pengaturan Prioritas (WF 7: Full Width Banner) */}
      <button
        type="button"
        onClick={onPriorityClick}
        className="w-full border border-[#dce8de] bg-gradient-to-r from-white via-[#fcfdfa] to-[#f4f9f0] hover:border-[#80c98d] hover:bg-[#f7fcf3] rounded-2xl p-3.5 flex items-center justify-between shadow-[0_4px_14px_rgba(2,47,58,0.03)] transition-all group"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#e5f5de] text-[#1b7a42] flex items-center justify-center flex-shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 6h16M7 12h13M10 18h10" />
              <path d="m4 6 2-2m-2 2 2 2M4 18h3" />
            </svg>
          </div>
          <div className="text-left">
            <b className="block text-xs font-bold text-[#022f3a]">Atur prioritas sumber dana</b>
            <span className="text-[11px] text-[#71858a]">Atur urutan pemakaian akun</span>
          </div>
        </div>
        <svg className="w-4 h-4 text-[#71858a] group-hover:translate-x-1 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m9 18 6-6-6-6" />
        </svg>
      </button>

      {/* Grid Sumber Dana Dua Kolom (WF 7) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {/* Card 1: Tambah Sumber Dana (Border putus-putus, posisi pertama) */}
        <button
          type="button"
          onClick={onOpenAddProvider}
          className="border-2 border-dashed border-[#b9d7bc] hover:border-[#009339] bg-gradient-to-br from-[#f8fcf6] to-[#edf7ed] hover:from-[#f1faef] hover:to-[#e4f4e4] rounded-[20px] p-5 text-left flex flex-col justify-between min-h-[178px] transition-all group shadow-sm hover:shadow-md cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-[#e1f5d8] text-[#1b7a42] group-hover:bg-[#7ed957] group-hover:text-[#022f3a] flex items-center justify-center transition-colors">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 5v14M5 12h14" />
              </svg>
            </div>
            <div>
              <strong className="block font-heading text-sm font-extrabold text-[#022f3a]">
                Tambah Sumber Dana
              </strong>
              <span className="text-[10px] text-[#009339] font-bold">Integrasi rekening & e-wallet</span>
            </div>
          </div>

          <p className="text-xs text-[#71858a] my-2 leading-relaxed">
            Hubungkan rekening bank atau e-wallet lain untuk melengkapi ringkasan danamu.
          </p>

          <div className="text-xs font-bold text-[#009339] flex items-center gap-1.5 group-hover:gap-2.5 transition-all">
            <span>Tambahkan akun baru</span>
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </div>
        </button>

        {/* Empty State jika belum ada akun tertaut */}
        {accounts.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-[#dce8de] rounded-[20px] p-5 text-center flex flex-col items-center justify-center min-h-[178px]">
            <div className="w-11 h-11 rounded-2xl bg-[#f0f7ee] text-[#009339] flex items-center justify-center mb-2.5">
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
                <polyline points="7 3 7 8 15 8" />
              </svg>
            </div>
            <strong className="font-heading font-bold text-sm text-[#022f3a] mb-1">
              Tambahkan akun untuk melihat akun tertaut
            </strong>
            <p className="text-xs text-[#71858a] max-w-xs">
              Belum ada rekening bank atau e-wallet yang terhubung. Klik "Tambah Sumber Dana" untuk mulai menautkan.
            </p>
          </div>
        ) : (
          accounts.map((account) => {
            const pct = totalLikuiditas > 0 ? (account.balance / totalLikuiditas) * 100 : 0;
            const formattedBal = new Intl.NumberFormat("id-ID", {
              style: "currency",
              currency: "IDR",
              maximumFractionDigits: 0,
            }).format(account.balance);

            // SVG circle circumference for radius 18
            const radius = 18;
            const circumference = 2 * Math.PI * radius;
            const strokeOffset = circumference - (pct / 100) * circumference;

            return (
              <article
                key={account.id}
                className="bg-white border border-[#dce8de] rounded-[20px] p-5 shadow-[0_7px_20px_rgba(2,47,58,0.035)] relative overflow-hidden flex flex-col justify-between min-h-[178px] hover:border-[#a9d29e] transition-all"
              >
                {/* Sisi Kiri Atas: Identitas Akun & Status Terhubung */}
                <div>
                  <div className="flex items-start justify-between gap-2 mb-3">
                    <div className="flex items-center gap-3">
                      <ProviderIconBadge id={account.id} name={account.name} />
                      <div>
                        <h3 className="font-heading font-extrabold text-sm text-[#022f3a] leading-none">
                          {account.name}
                        </h3>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#71858a] mt-1">
                          <span>{account.account}</span>
                          <span>•</span>
                          <span className="font-medium">{account.kind}</span>
                        </div>
                      </div>
                    </div>

                    {/* Status Badge Terhubung */}
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-[#e1f6d8] text-[#1e783a]">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#009339] animate-pulse" />
                      Terhubung
                    </span>
                  </div>

                  {/* Saldo Akun */}
                  <div className="my-2">
                    <div className="font-heading font-extrabold text-xl sm:text-2xl text-[#022f3a] tracking-tight">
                      {hiddenBalance ? "••••••" : formattedBal}
                    </div>
                  </div>
                </div>

                {/* Status Sinkronisasi & Donut Chart Persentase Kontribusi */}
                <div className="flex items-center justify-between pt-2 border-t border-[#edf3ed]">
                  {/* Status sinkronisasi */}
                  <div className="flex items-center gap-1.5 text-[11px] text-[#71858a]">
                    <svg className="w-3.5 h-3.5 text-[#009339]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M21 12a9 9 0 0 0-9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                      <path d="M3 3v5h5" />
                      <path d="M3 12a9 9 0 0 0 9 9 9.75 9.75 0 0 0 6.74-2.74L21 16" />
                      <path d="M16 16h5v5" />
                    </svg>
                    <span>
                      Sinkron <b>{account.sync}</b>
                    </span>
                  </div>

                  {/* Donut Chart & Persentase Kontribusi (WF 7) */}
                  <div className="flex items-center gap-2 pr-10">
                    <div className="relative w-10 h-10 flex items-center justify-center">
                      <svg className="w-10 h-10 -rotate-90" viewBox="0 0 44 44">
                        <circle
                          cx="22"
                          cy="22"
                          r={radius}
                          className="stroke-[#edf3ed]"
                          strokeWidth="4"
                          fill="none"
                        />
                        <circle
                          cx="22"
                          cy="22"
                          r={radius}
                          className="stroke-[#7ed957] transition-all duration-700 ease-out"
                          strokeWidth="4"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeOffset}
                          strokeLinecap="round"
                          fill="none"
                        />
                      </svg>
                      <span className="absolute text-[9px] font-extrabold text-[#022f3a]">
                        {pct.toFixed(0)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tombol Kelola: Seperempat Lingkaran di Pojok Kanan Bawah (WF 7) */}
                <button
                  type="button"
                  onClick={() => onManageAccount(account)}
                  title={`Kelola ${account.name}`}
                  aria-label={`Kelola ${account.name}`}
                  className="absolute right-0 bottom-0 w-12 h-12 bg-gradient-to-br from-[#f2f7ef] to-[#dff0d8] hover:from-[#7ed957] hover:to-[#009339] text-[#022f3a] hover:text-white rounded-tl-[24px] flex items-center justify-center pl-1.5 pt-1.5 transition-all shadow-inner group"
                >
                  <svg className="w-4 h-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="m9 18 6-6-6-6" />
                  </svg>
                </button>
              </article>
            );
          })
        )}
      </div>
    </section>
  );
};
