"use client";

import React from "react";
import {
  Utensils,
  Receipt,
  HeartPulse,
  Sparkles,
  Bus,
  Film,
  Landmark,
  Users,
  MoreHorizontal,
  Info,
} from "lucide-react";
import { CategoryAllocationItem } from "../types";

interface BudgetCategoryDetailListProps {
  categories: CategoryAllocationItem[];
  periodeLabel: string;
  selectedCategoryName: string | null;
  onSelectCategory: (categoryName: string) => void;
}

function getCategoryIcon(iconName: string) {
  switch (iconName) {
    case "Utensils":
      return <Utensils className="h-5 w-5" />;
    case "Receipt":
      return <Receipt className="h-5 w-5" />;
    case "HeartPulse":
      return <HeartPulse className="h-5 w-5" />;
    case "Sparkles":
      return <Sparkles className="h-5 w-5" />;
    case "Bus":
      return <Bus className="h-5 w-5" />;
    case "Film":
      return <Film className="h-5 w-5" />;
    case "Landmark":
      return <Landmark className="h-5 w-5" />;
    case "Users":
      return <Users className="h-5 w-5" />;
    default:
      return <MoreHorizontal className="h-5 w-5" />;
  }
}

export function BudgetCategoryDetailList({
  categories,
  periodeLabel,
  selectedCategoryName,
  onSelectCategory,
}: BudgetCategoryDetailListProps) {
  return (
    <div className="overflow-hidden rounded-3xl border border-[#dfeae2] bg-white shadow-lg shadow-[#022f3a]/4">
      {/* Header Dark Green Gradient sesuai MU_Smart Budgeting.html */}
      <div
        className="p-5 text-center text-white"
        style={{
          background:
            "linear-gradient(155deg, #073d44 0%, #06484b 56%, #073d44 100%)",
        }}
      >
        <h3 className="font-heading text-lg font-bold">Rincian Anggaran</h3>
        <p className="mt-0.5 text-xs text-[#a8c6bf]">{periodeLabel}</p>
      </div>

      {/* 1-Column Interactive List */}
      <div className="divide-y divide-[#edf3ec] p-3 sm:p-5">
        {categories.map((cat) => {
          const isSelected = selectedCategoryName === cat.namaKategori;
          const barWidth = Math.min(100, Math.max(0, cat.persentasePenggunaan));
          const isOver = cat.status === "Melebihi anggaran";
          const overAmount = Math.max(
            0,
            cat.nominalTerpakai - cat.nominalAlokasi
          );

          return (
            <div
              key={cat.id}
              id={`cat-row-${cat.namaKategori.replace(/\s+/g, "-")}`}
              onClick={() => onSelectCategory(cat.namaKategori)}
              className={`group flex cursor-pointer flex-col gap-3 rounded-2xl p-3.5 transition-all sm:p-4 ${
                isSelected
                  ? "border-2 border-dashed border-[#009339] bg-[#f2faf0] shadow-xs"
                  : "hover:bg-[#fbfdfa]"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition ${
                      isSelected
                        ? "bg-[#009339] text-white"
                        : "bg-[#edf8e9] text-[#009339] group-hover:bg-[#e4f6df]"
                    }`}
                  >
                    {getCategoryIcon(cat.ikonKategori)}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-heading text-sm font-bold text-[#022f3a]">
                        {cat.namaKategori}
                      </h4>
                      {cat.qrisExpenseCount && cat.qrisExpenseCount > 0 ? (
                        <span className="rounded-full bg-[#e6f7e1] px-2 py-0.5 text-[10px] font-bold text-[#1d753b]">
                          {cat.qrisExpenseCount}x QRIS
                        </span>
                      ) : null}
                    </div>
                    <span className="text-[11px] font-semibold text-[#81928d]">
                      Rp{cat.nominalTerpakai.toLocaleString("id-ID")}{" "}
                      <span className="font-normal text-[#a6b5b0]">/</span> Rp
                      {cat.nominalAlokasi.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>

                {/* Status Badge & Sisa/Lebih */}
                <div className="flex flex-col items-end gap-1">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold tracking-wide ${
                      isOver
                        ? "border border-[#f1d1ce] bg-[#fff0ef] text-[#b5423d]"
                        : cat.status === "Mencapai batas"
                        ? "border border-[#f3dfbb] bg-[#fff6e6] text-[#8c6416]"
                        : cat.status === "Mendekati batas"
                        ? "border border-[#fae8a8] bg-[#fffbe6] text-[#946800]"
                        : "border border-[#d8efd2] bg-[#edf8e9] text-[#1e783a]"
                    }`}
                  >
                    {cat.status}
                  </span>
                  <span
                    className={`text-[10px] font-semibold ${
                      isOver ? "text-[#b5423d]" : "text-[#71858a]"
                    }`}
                  >
                    {isOver
                      ? `Lebih: Rp${overAmount.toLocaleString("id-ID")}`
                      : `Sisa: Rp${cat.sisaKategori.toLocaleString("id-ID")}`}
                  </span>
                </div>
              </div>

              {/* Progress Bar */}
              <div className="flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#edf4ed]">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      isOver
                        ? "bg-[#e75d58]"
                        : cat.status === "Mencapai batas"
                        ? "bg-[#f59e0b]"
                        : cat.status === "Mendekati batas"
                        ? "bg-[#f5c85b]"
                        : "bg-gradient-to-r from-[#7ed957] to-[#009339]"
                    }`}
                    style={{ width: `${barWidth}%` }}
                  />
                </div>
                <span
                  className={`w-11 text-right text-xs font-black ${
                    isOver
                      ? "text-[#e75d58]"
                      : cat.status === "Mendekati batas" ||
                        cat.status === "Mencapai batas"
                      ? "text-[#946800]"
                      : "text-[#022f3a]"
                  }`}
                >
                  {cat.persentasePenggunaan}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Prototype Note */}
      <div className="flex items-center justify-center gap-1.5 border-t border-[#edf3ec] bg-[#fbfdfa] p-3 text-[11px] text-[#71858a]">
        <Info className="h-3.5 w-3.5 text-[#009339]" />
        <span>
          Data pengeluaran dan insight pada tampilan ini terhubung dengan QRIS serta dilengkapi simulasi prototype.
        </span>
      </div>
    </div>
  );
}
