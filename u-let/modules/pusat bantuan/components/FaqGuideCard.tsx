"use client";

import React from "react";
import { ArrowRight, BookOpen, FileBadge2, HelpCircle, ShieldCheck } from "lucide-react";

interface FaqGuideCardProps {
  onOpenFaq: () => void;
}

export const FaqGuideCard: React.FC<FaqGuideCardProps> = ({ onOpenFaq }) => {
  return (
    <section className="relative overflow-hidden rounded-[24px] bg-[#009339] text-white p-6 sm:p-7 shadow-[0_14px_34px_rgba(0,147,57,0.18)] flex flex-col justify-between">
      {/* Decorative Background Rings & Soft Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 h-56 w-56 rounded-full border border-white/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-6 -right-6 h-36 w-36 rounded-full border border-white/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-20 -left-16 h-60 w-60 rounded-full bg-[#7ed957]/25 blur-2xl"
      />

      <div className="relative z-10">
        {/* Topline */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#7ed957] text-[#022f3a] shadow-sm">
            <BookOpen className="w-5 h-5" />
          </span>
          <span className="inline-flex items-center rounded-full border border-white/25 bg-white/12 px-3 py-1 text-[10.5px] font-extrabold tracking-[0.1em] uppercase text-white">
            PANDUAN U-LET
          </span>
        </div>

        {/* Main Copy */}
        <span className="block text-[10.5px] font-extrabold tracking-[0.12em] uppercase text-[#c7f6b0] mb-1.5">
          BANTUAN DALAM GENGGAMAN
        </span>
        <h2 className="font-heading text-[22px] sm:text-[24px] font-extrabold leading-snug text-white mb-2.5">
          Jawaban yang kamu cari, ada di sini.
        </h2>
        <p className="text-[13.5px] leading-relaxed text-[#e3f7e7] mb-5">
          Kenali cara kerja U-LET dan temukan panduan praktis untuk mengelola
          sumber dana serta transaksi dengan lebih tenang.
        </p>

        {/* Two Insight Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-6">
          <div className="rounded-[16px] border border-white/20 bg-white/12 backdrop-blur-2xs p-4">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 text-[#c7f6b0] mb-2.5">
              <ShieldCheck className="w-4 h-4" />
            </span>
            <span className="block text-[10px] font-extrabold tracking-[0.09em] uppercase text-[#c7f6b0] mb-1">
              CARA KERJA U-LET
            </span>
            <strong className="block font-heading text-[14px] font-bold text-white mb-1">
              Dana tetap di akun asal
            </strong>
            <p className="text-[12px] leading-relaxed text-[#e2f5e6]">
              U-LET membantu mengatur pembayaran tanpa menampung saldo sebagai
              dana perantara.
            </p>
          </div>

          <div className="rounded-[16px] border border-white/20 bg-white/12 backdrop-blur-2xs p-4">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-white/15 text-[#c7f6b0] mb-2.5">
              <FileBadge2 className="w-4 h-4" />
            </span>
            <span className="block text-[10px] font-extrabold tracking-[0.09em] uppercase text-[#c7f6b0] mb-1">
              SAAT MELAPOR
            </span>
            <strong className="block font-heading text-[14px] font-bold text-white mb-1">
              Sertakan Reference ID
            </strong>
            <p className="text-[12px] leading-relaxed text-[#e2f5e6]">
              Tambahkan ID transaksi jika kendala yang kamu alami berkaitan
              dengan pembayaran.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom CTA */}
      <button
        type="button"
        onClick={onOpenFaq}
        className="relative z-10 w-full flex items-center justify-between rounded-[14px] bg-[#7ed957] hover:bg-[#8be366] active:scale-[0.99] text-[#022f3a] font-bold text-[14.5px] pl-5 pr-3 py-3 transition-all cursor-pointer shadow-sm"
      >
        <span className="inline-flex items-center gap-2">
          <HelpCircle className="w-4 h-4" />
          <span>Jelajahi FAQ Lengkap</span>
        </span>
        <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#022f3a]/12 text-[#022f3a]">
          <ArrowRight className="w-4 h-4" />
        </span>
      </button>
    </section>
  );
};
