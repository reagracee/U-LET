"use client";

import React from "react";
import { AlertTriangle, CheckCircle, TrendingUp } from "lucide-react";

interface BudgetTotalHeroCardProps {
  totalAnggaran: number;
  totalTerpakai: number;
  sisaAnggaran: number;
  persentaseSisa: number;
  persentaseTerpakai: number;
  isOverBudget: boolean;
}

export function BudgetTotalHeroCard({
  totalAnggaran,
  totalTerpakai,
  sisaAnggaran,
  persentaseSisa,
  persentaseTerpakai,
  isOverBudget,
}: BudgetTotalHeroCardProps) {
  const hasUnsetBudget = totalAnggaran === 0 && totalTerpakai > 0;
  const isWarning =
    totalAnggaran > 0 && persentaseTerpakai >= 80 && !isOverBudget;
  const progressWidth = Math.min(100, Math.max(0, persentaseTerpakai));

  return (
    <div className="relative overflow-hidden rounded-3xl border border-[#dfeae2] bg-gradient-to-b from-white to-[#fbfdfa] p-6 text-center shadow-lg shadow-[#022f3a]/4 sm:p-8">
      {/* Soft decorative background circles */}
      <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-[#7ed957]/10 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-[#009339]/5 blur-3xl" />

      <div className="relative z-10 mx-auto max-w-xl">
        <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#71858a]">
          TOTAL ANGGARAN TERPAKAI
        </span>

        {/* Big Amount Typography */}
        <div className="mt-2 flex flex-wrap items-baseline justify-center gap-2">
          <span
            className={`font-heading text-3xl font-black sm:text-4xl ${
              isOverBudget ? "text-[#e75d58]" : "text-[#022f3a]"
            }`}
          >
            Rp{totalTerpakai.toLocaleString("id-ID")}
          </span>
          <span className="text-sm font-bold text-[#81928d] sm:text-base">
            / Rp{totalAnggaran.toLocaleString("id-ID")}
          </span>
        </div>

        {/* Large Progress Bar */}
        <div className="mt-4 h-3.5 w-full overflow-hidden rounded-full bg-[#edf4ed] p-0.5 shadow-inner">
          <div
            className={`h-full rounded-full transition-all duration-500 ${
              isOverBudget
                ? "bg-gradient-to-r from-[#f59e0b] to-[#e75d58]"
                : isWarning
                ? "bg-gradient-to-r from-[#7ed957] to-[#f5c85b]"
                : "bg-gradient-to-r from-[#7ed957] to-[#009339]"
            }`}
            style={{ width: `${progressWidth}%` }}
          />
        </div>

        {/* Remaining & Percentage info row */}
        <div className="mt-3 flex flex-wrap items-center justify-between text-xs font-bold sm:text-sm">
          {hasUnsetBudget ? (
            <div className="inline-flex items-center gap-1.5 text-[#946800]">
              <AlertTriangle className="h-4 w-4" />
              <span>Anggaran periode ini belum diatur (Rp0)</span>
            </div>
          ) : isOverBudget ? (
            <div className="inline-flex items-center gap-1.5 text-[#e75d58]">
              <AlertTriangle className="h-4 w-4" />
              <span>
                Kelebihan anggaran: Rp
                {(totalTerpakai - totalAnggaran).toLocaleString("id-ID")}
              </span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-1.5 text-[#009339]">
              <CheckCircle className="h-4 w-4" />
              <span>Sisa anggaran: Rp{sisaAnggaran.toLocaleString("id-ID")}</span>
            </div>
          )}

          <div
            className={`${
              hasUnsetBudget
                ? "text-[#946800]"
                : isOverBudget
                ? "text-[#e75d58]"
                : isWarning
                ? "text-[#946800]"
                : "text-[#58736a]"
            }`}
          >
            {totalAnggaran === 0 && totalTerpakai === 0
              ? "Belum ada aktivitas transaksi"
              : hasUnsetBudget
              ? "Belum ada batas anggaran"
              : isOverBudget
              ? `Penggunaan ${persentaseTerpakai}% (Melampaui)`
              : `${persentaseSisa}% tersisa (${persentaseTerpakai}% terpakai)`}
          </div>
        </div>
      </div>
    </div>
  );
}
