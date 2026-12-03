"use client";

import React from "react";
import { Sparkles, AlertCircle } from "lucide-react";
import { CategoryAllocationItem, SmartInsightData } from "../types";

interface BudgetChartAndInsightGridProps {
  categories: CategoryAllocationItem[];
  insight: SmartInsightData;
  selectedCategoryName: string | null;
  onSelectCategory: (categoryName: string) => void;
}

const MULTI_LINE_LABELS: Record<string, [string, string?]> = {
  "Kebutuhan Pokok": ["Kebutuhan", "Pokok"],
  Tagihan: ["Tagihan"],
  Kesehatan: ["Kesehatan"],
  "Perawatan Diri": ["Perawatan", "Diri"],
  Transportasi: ["Transportasi"],
  "Gaya Hidup & Hiburan": ["Gaya Hidup", "& Hiburan"],
  "Kewajiban Finansial": ["Kewajiban", "Finansial"],
  "Sosial & Keluarga": ["Sosial &", "Keluarga"],
  Lainnya: ["Lainnya"],
};

function formatYTick(val: number): string {
  if (val === 0) return "0";
  if (val >= 1000000) {
    const jt = val / 1000000;
    return `${Number.isInteger(jt) ? jt : jt.toFixed(1).replace(".", ",")} jt`;
  }
  return `${Math.round(val / 1000)} rb`;
}

export function BudgetChartAndInsightGrid({
  categories,
  insight,
  selectedCategoryName,
  onSelectCategory,
}: BudgetChartAndInsightGridProps) {
  // Skala Y dinamis (minimum 1.000.000 sesuai MU_Smart Budgeting.html)
  const peakVal = Math.max(
    1000000,
    ...categories.map((c) => c.nominalTerpakai)
  );
  const yMax = Math.ceil(peakVal / 200000) * 200000;
  const tickCount = 5;
  const yTicks = Array.from({ length: tickCount + 1 }, (_, i) =>
    Math.round((yMax / tickCount) * (tickCount - i))
  );

  // Koordinat SVG Chart sesuai gaya MU_Smart Budgeting.html
  const svgW = 860;
  const svgH = 380;
  const padLeft = 72;
  const padRight = 22;
  const padTop = 34;
  const padBottom = 68;
  const plotW = svgW - padLeft - padRight;
  const plotH = svgH - padTop - padBottom;
  const colW = plotW / Math.max(categories.length, 1);
  const barW = Math.min(46, colW * 0.54);

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* ========================================================
          KOLOM KIRI: INTERACTIVE SVG BAR CHART (7 / 12)
         ======================================================== */}
      <div className="flex flex-col justify-between rounded-3xl border border-[#dfeae2] bg-white p-5 shadow-lg shadow-[#022f3a]/4 sm:p-6 lg:col-span-7">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0f5ee] pb-3">
          <div>
            <h3 className="font-heading text-base font-extrabold text-[#022f3a]">
              Grafik Pengeluaran per Kategori
            </h3>
            <p className="text-[11px] text-[#71858a]">
              Klik batang untuk menandai dan melihat rincian kategori
            </p>
          </div>

          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#edf8e9] px-2.5 py-1 text-[10px] font-bold text-[#1f793b]">
            <span className="h-2 w-2 rounded-full bg-[#009339]" />
            Nominal Terpakai
          </span>
        </div>

        <div className="mt-3 w-full">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-auto w-full select-none overflow-visible"
            role="img"
            aria-label="Grafik batang pengeluaran per kategori"
          >
            <defs>
              <linearGradient id="uletBarNormal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7ed957" />
                <stop offset="100%" stopColor="#009339" />
              </linearGradient>
              <linearGradient id="uletBarWarn" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f5c85b" />
                <stop offset="100%" stopColor="#d98218" />
              </linearGradient>
              <linearGradient id="uletBarOver" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#f2746f" />
                <stop offset="100%" stopColor="#d6423d" />
              </linearGradient>
              <linearGradient id="uletBarSelected" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0e7d4f" />
                <stop offset="100%" stopColor="#074148" />
              </linearGradient>
            </defs>

            {/* Horizontal Gridlines & Y-Axis Ticks */}
            {yTicks.map((tickVal) => {
              const y = padTop + plotH - (tickVal / yMax) * plotH;
              return (
                <g key={tickVal}>
                  <text
                    x={padLeft - 12}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="12"
                    fontWeight="600"
                    fill="#81928d"
                  >
                    {formatYTick(tickVal)}
                  </text>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={svgW - padRight}
                    y2={y}
                    stroke={tickVal === 0 ? "#d6e4da" : "#eaf1ea"}
                    strokeWidth={tickVal === 0 ? "1.5" : "1"}
                    strokeDasharray={tickVal === 0 ? undefined : "4 4"}
                  />
                </g>
              );
            })}

            {/* Bars + Labels */}
            {categories.map((cat, idx) => {
              const cx = padLeft + colW * idx + colW / 2;
              const rawH = (cat.nominalTerpakai / yMax) * plotH;
              const h = cat.nominalTerpakai > 0 ? Math.max(10, rawH) : 4;
              const x = cx - barW / 2;
              const y = padTop + plotH - h;

              const isSelected = selectedCategoryName === cat.namaKategori;
              const isOver = cat.status === "Melebihi anggaran";
              const isWarn =
                cat.status === "Mendekati batas" ||
                cat.status === "Mencapai batas";

              const fillUrl = isSelected
                ? "url(#uletBarSelected)"
                : isOver
                ? "url(#uletBarOver)"
                : isWarn
                ? "url(#uletBarWarn)"
                : "url(#uletBarNormal)";

              const labelLines = MULTI_LINE_LABELS[cat.namaKategori] || [
                cat.namaKategori,
              ];

              const shortVal =
                cat.nominalTerpakai >= 1000000
                  ? `${(cat.nominalTerpakai / 1000000)
                      .toFixed(1)
                      .replace(".", ",")} jt`
                  : cat.nominalTerpakai > 0
                  ? `${Math.round(cat.nominalTerpakai / 1000)} rb`
                  : "0";

              return (
                <g
                  key={cat.id}
                  onClick={() => onSelectCategory(cat.namaKategori)}
                  className="cursor-pointer"
                >
                  {/* Invisible wider hit zone */}
                  <rect
                    x={padLeft + colW * idx}
                    y={padTop}
                    width={colW}
                    height={plotH + 56}
                    fill="transparent"
                  />

                  {/* Selection highlight backdrop */}
                  {isSelected && (
                    <rect
                      x={x - 6}
                      y={padTop - 8}
                      width={barW + 12}
                      height={plotH + 14}
                      rx={12}
                      fill="#e8f7e4"
                      stroke="#009339"
                      strokeWidth="1.5"
                      strokeDasharray="4 3"
                    />
                  )}

                  {/* Rounded Top Bar */}
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={h}
                    rx={8}
                    fill={fillUrl}
                  />

                  {/* Value above bar */}
                  <text
                    x={cx}
                    y={y - 8}
                    textAnchor="middle"
                    fontSize="12"
                    fontWeight="800"
                    fill={
                      isSelected
                        ? "#074148"
                        : isOver
                        ? "#b5423d"
                        : "#022f3a"
                    }
                  >
                    {shortVal}
                  </text>

                  {/* Multi-line Category Name */}
                  {labelLines.map((line, lineIdx) => (
                    <text
                      key={lineIdx}
                      x={cx}
                      y={padTop + plotH + 22 + lineIdx * 15}
                      textAnchor="middle"
                      fontSize="11.5"
                      fontWeight={isSelected ? "800" : "600"}
                      fill={isSelected ? "#009339" : "#587075"}
                    >
                      {line}
                    </text>
                  ))}
                </g>
              );
            })}
          </svg>
        </div>

        <div className="mt-2 flex items-center justify-between border-t border-[#f0f5ee] pt-2 text-[10px] text-[#71858a]">
          <span>Sumbu Y: Nominal Rupiah</span>
          <span>Sumbu X: 9 Kategori Anggaran</span>
        </div>
      </div>

      {/* ========================================================
          KOLOM KANAN: SMART INSIGHT CARD (5 / 12)
         ======================================================== */}
      <div className="flex flex-col overflow-hidden rounded-3xl border border-[#dfeae2] bg-white shadow-lg shadow-[#022f3a]/4 lg:col-span-5">
        <div
          className="relative overflow-hidden p-6 text-white shadow-inner"
          style={{
            background:
              "linear-gradient(155deg, #074148 0%, #085d50 56%, #0b7952 100%)",
          }}
        >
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

        <div className="flex flex-1 flex-col justify-between gap-4 p-5">
          {insight.alertTitle && (
            <div className="flex items-start gap-3 rounded-2xl border border-[#fee2e2] bg-[#fff5f5] p-3 text-xs text-[#b91c1c]">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#e75d58]" />
              <div>
                <strong className="block font-bold">{insight.alertTitle}</strong>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#7f1d1d]">
                  {insight.alertDescription}
                </p>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[#e2ece2] bg-[#f9fcf8] p-3">
              <span className="block text-[10px] font-bold uppercase tracking-wider text-[#71858a]">
                Kategori Terpakai
              </span>
              <div className="mt-1 flex items-baseline gap-1">
                <span className="font-heading text-xl font-black text-[#022f3a]">
                  {insight.categoriesUsedCount}
                </span>
                <span className="text-xs font-semibold text-[#81928d]">
                  / 9
                </span>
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
