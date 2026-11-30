"use client";

import React from "react";
import {
  Sparkles,
  AlertCircle,
  CheckCircle2,
  PieChart as PieChartIcon,
  TrendingUp,
} from "lucide-react";
import { CategoryAllocationItem, SmartInsightData } from "../types";

interface BudgetChartAndInsightGridProps {
  categories: CategoryAllocationItem[];
  insight: SmartInsightData;
  selectedCategoryName: string | null;
  onSelectCategory: (categoryName: string) => void;
}

export function BudgetChartAndInsightGrid({
  categories,
  insight,
  selectedCategoryName,
  onSelectCategory,
}: BudgetChartAndInsightGridProps) {
  // Find max value for Y-axis scaling (default min scale 1.000.000)
  const maxExpense = Math.max(
    1000000,
    ...categories.map((c) => Math.max(c.nominalTerpakai, c.nominalAlokasi))
  );

  const yTicks = [1000000, 800000, 600000, 400000, 200000, 0];

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* ========================================================
          KOLOM KIRI: GRAFIK PENGELUARAN PER KATEGORI (7 / 12)
         ======================================================== */}
      <div className="flex flex-col justify-between rounded-3xl border border-[#dfeae2] bg-white p-5 shadow-lg shadow-[#022f3a]/4 sm:p-6 lg:col-span-7">
        <div className="flex items-center justify-between border-b border-[#f0f5ee] pb-3">
          <div>
            <h3 className="font-heading text-base font-bold text-[#022f3a]">
              Grafik Pengeluaran per Kategori
            </h3>
            <p className="text-[11px] text-[#71858a]">
              Klik batang untuk menandai dan melihat rincian kategori
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full bg-[#edf8e9] px-2.5 py-1 text-[10px] font-bold text-[#1f793b]">
              <span className="h-2 w-2 rounded-full bg-[#009339]" />
              Nominal Terpakai
            </span>
          </div>
        </div>

        {/* Bar Chart Container */}
        <div className="mt-4 flex-1">
          <div className="relative h-64 w-full">
            {/* Horizontal Gridlines & Y-ticks */}
            <div className="absolute inset-x-0 inset-y-4 flex flex-col justify-between text-[10px] text-[#81928d]">
              {yTicks.map((tick) => (
                <div key={tick} className="flex items-center gap-2">
                  <span className="w-12 text-right font-medium">
                    {tick === 0 ? "0" : `${tick / 1000} rb`}
                  </span>
                  <div className="h-[1px] flex-1 border-b border-dashed border-[#e6eee6]" />
                </div>
              ))}
            </div>

            {/* Bars */}
            <div className="absolute inset-y-4 right-2 left-14 flex items-end justify-between gap-1 sm:gap-2">
              {categories.map((cat) => {
                const heightPercent = Math.min(
                  100,
                  Math.max(4, (cat.nominalTerpakai / maxExpense) * 100)
                );
                const isSelected = selectedCategoryName === cat.namaKategori;

                return (
                  <div
                    key={cat.id}
                    onClick={() => onSelectCategory(cat.namaKategori)}
                    className="group flex flex-1 cursor-pointer flex-col items-center justify-end h-full"
                  >
                    {/* Value Tooltip Label on top */}
                    <span
                      className={`mb-1 text-[9px] font-black transition-opacity ${
                        isSelected
                          ? "opacity-100 text-[#009339]"
                          : "opacity-80 group-hover:opacity-100 text-[#022f3a]"
                      }`}
                    >
                      {cat.nominalTerpakai > 0
                        ? `${Math.round(cat.nominalTerpakai / 1000)}k`
                        : "0"}
                    </span>

                    {/* Vertical Bar */}
                    <div className="w-full max-w-[32px] rounded-t-lg bg-[#edf4ed] p-0.5">
                      <div
                        className={`w-full rounded-t-md transition-all duration-300 ${
                          isSelected
                            ? "bg-[#009339] shadow-md shadow-[#009339]/30 ring-2 ring-[#7ed957]"
                            : cat.status === "Melebihi anggaran"
                            ? "bg-gradient-to-t from-[#f59e0b] to-[#e75d58]"
                            : "bg-gradient-to-t from-[#009339] to-[#7ed957] group-hover:brightness-95"
                        }`}
                        style={{ height: `${heightPercent}%` }}
                      />
                    </div>

                    {/* X-axis Label */}
                    <span
                      className={`mt-2 block w-full truncate text-center text-[9px] font-semibold transition ${
                        isSelected
                          ? "font-extrabold text-[#009339]"
                          : "text-[#62777b] group-hover:text-[#022f3a]"
                      }`}
                      title={cat.namaKategori}
                    >
                      {cat.namaKategori.split(" ")[0]}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between border-t border-[#f0f5ee] pt-2 text-[10px] text-[#71858a]">
          <span>Sumbu Y: Nominal Rupiah</span>
          <span>Sumbu X: 9 Kategori Anggaran</span>
        </div>
      </div>

      {/* ========================================================
          KOLOM KANAN: SMART INSIGHT CARD (5 / 12)
         ======================================================== */}
      <div className="flex flex-col overflow-hidden rounded-3xl border border-[#dfeae2] bg-white shadow-lg shadow-[#022f3a]/4 lg:col-span-5">
        {/* Top Part: Dark Green Gradient */}
        <div className="relative overflow-hidden bg-gradient-to-br from-[#073f45] via-[#075b51] to-[#087b50] p-6 text-white shadow-inner">
          {/* Decorative Pattern Background */}
          <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full border border-white/10 shadow-[0_0_0_20px_rgba(255,255,255,0.03)]" />

          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-1 text-[10px] font-extrabold tracking-widest text-[#b8ee9e]">
              <Sparkles className="h-3 w-3 text-[#7ed957]" />
              <span>SMART INSIGHT</span>
            </div>

            <h3 className="mt-3 font-heading text-lg font-bold leading-snug text-white sm:text-xl">
              {insight.headline}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#d3e8dd]">
              {insight.description}
            </p>

            {/* Main Metric */}
            <div className="mt-4 flex items-baseline justify-between border-t border-white/10 pt-3">
              <div>
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#b8ee9e]">
                  Nominal Kategori Terbesar
                </span>
                <div className="font-heading text-2xl font-black text-[#d5f7bd]">
                  Rp{insight.topCategoryAmount.toLocaleString("id-ID")}
                </div>
              </div>
              <span className="text-right text-xs font-bold text-[#b8ee9e]">
                {insight.topCategoryPercentage}% dari total
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Part: White details */}
        <div className="flex flex-1 flex-col justify-between gap-4 p-5">
          {/* Alert / Warning row */}
          {insight.alertTitle && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#fee2e2] bg-[#fff5f5] p-3 text-xs text-[#b91c1c]">
              <AlertCircle className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#e75d58]" />
              <div>
                <strong className="block font-bold">{insight.alertTitle}</strong>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#7f1d1d]">
                  {insight.alertDescription}
                </p>
              </div>
            </div>
          )}

          {/* 2 Metrics Cards side-by-side */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#e2ece2] bg-[#f9fcf8] p-3">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#71858a]">
                Kategori Terpakai
              </span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="font-heading text-xl font-black text-[#022f3a]">
                  {insight.categoriesUsedCount}
                </span>
                <span className="text-xs font-semibold text-[#81928d]">/ 9</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#e2ece2] bg-[#f9fcf8] p-3">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#71858a]">
                Status Anggaran
              </span>
              <div className="mt-1 flex items-center gap-1.5">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    insight.overallStatus === "Terkendali"
                      ? "bg-[#009339]"
                      : insight.overallStatus === "Hampir penuh"
                      ? "bg-[#f5c85b]"
                      : "bg-[#e75d58]"
                  }`}
                />
                <span
                  className={`font-heading text-xs font-black ${
                    insight.overallStatus === "Terkendali"
                      ? "text-[#009339]"
                      : insight.overallStatus === "Hampir penuh"
                      ? "text-[#946800]"
                      : "text-[#e75d58]"
                  }`}
                >
                  {insight.overallStatus}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
