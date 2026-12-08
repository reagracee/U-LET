"use client";

import React, { useEffect, useRef, useState } from "react";
import { Download, Filter, X } from "lucide-react";
import {
  FilterPeriodMode,
  OFFICIAL_TRANSACTION_CATEGORIES,
  RiwayatFilterState,
} from "../types";
import {
  MONTH_NAMES_FULL,
  getActiveFilterParts,
} from "../utils/riwayat-pdf";

interface RiwayatToolbarPopoverProps {
  activeFilters: RiwayatFilterState;
  availableYears: number[];
  onApplyFilters: (next: RiwayatFilterState) => void;
  onResetFilters: () => void;
  onDownloadPdf: () => void;
}

export const RiwayatToolbarPopover: React.FC<RiwayatToolbarPopoverProps> = ({
  activeFilters,
  availableYears,
  onApplyFilters,
  onResetFilters,
  onDownloadPdf,
}) => {
  const anchorRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);

  const [draftMode, setDraftMode] = useState<FilterPeriodMode>("");
  const [draftDate, setDraftDate] = useState<string>("");
  const [draftMonth, setDraftMonth] = useState<number>(12);
  const [draftYear, setDraftYear] = useState<number>(2026);
  const [draftFromDate, setDraftFromDate] = useState<string>("");
  const [draftToDate, setDraftToDate] = useState<string>("");
  const [draftCategory, setDraftCategory] = useState<string>("");

  const syncDraftFromActive = () => {
    const p = activeFilters.period;
    const defaultYear = availableYears[0] || new Date().getFullYear();
    if (!p) {
      setDraftMode("");
      setDraftDate("");
      setDraftMonth(new Date().getMonth() + 1);
      setDraftYear(defaultYear);
      setDraftFromDate("");
      setDraftToDate("");
    } else if (p.type === "date") {
      setDraftMode("date");
      setDraftDate(p.value);
    } else if (p.type === "month") {
      setDraftMode("month");
      setDraftMonth(p.month);
      setDraftYear(p.year);
    } else if (p.type === "year") {
      setDraftMode("year");
      setDraftYear(p.value);
    } else if (p.type === "range") {
      setDraftMode("range");
      setDraftFromDate(p.from);
      setDraftToDate(p.to);
    }
    setDraftCategory(activeFilters.category || "");
  };

  useEffect(() => {
    if (!isOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (anchorRef.current && !anchorRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen]);

  const isRangeInvalid =
    draftMode === "range" &&
    Boolean(draftFromDate && draftToDate && draftFromDate > draftToDate);

  const hasValidPeriod =
    (draftMode === "date" && /^\d{4}-\d{2}-\d{2}$/.test(draftDate)) ||
    (draftMode === "month" && draftMonth >= 1 && draftMonth <= 12 && draftYear > 2000) ||
    (draftMode === "year" && draftYear > 2000) ||
    (draftMode === "range" &&
      /^\d{4}-\d{2}-\d{2}$/.test(draftFromDate) &&
      /^\d{4}-\d{2}-\d{2}$/.test(draftToDate) &&
      draftFromDate <= draftToDate);

  const canApply =
    !isRangeInvalid && (hasValidPeriod || Boolean(draftCategory));

  const activeParts = getActiveFilterParts(activeFilters);

  const handleApply = () => {
    if (!canApply) return;
    let nextPeriod: RiwayatFilterState["period"] = null;
    if (draftMode === "date" && draftDate) {
      nextPeriod = { type: "date", value: draftDate };
    } else if (draftMode === "month") {
      nextPeriod = { type: "month", month: draftMonth, year: draftYear };
    } else if (draftMode === "year") {
      nextPeriod = { type: "year", value: draftYear };
    } else if (draftMode === "range" && draftFromDate && draftToDate) {
      nextPeriod = { type: "range", from: draftFromDate, to: draftToDate };
    }
    onApplyFilters({
      period: nextPeriod,
      category: draftCategory,
    });
    setIsOpen(false);
  };

  const handleReset = () => {
    setDraftMode("");
    setDraftDate("");
    setDraftFromDate("");
    setDraftToDate("");
    setDraftCategory("");
    onResetFilters();
    setIsOpen(false);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
      {/* Left: Filter Anchor + Active Summary */}
      <div className="flex flex-wrap items-center gap-2.5" ref={anchorRef}>
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              if (!isOpen) syncDraftFromActive();
              setIsOpen((prev) => !prev);
            }}
            aria-expanded={isOpen}
            className={`inline-flex items-center gap-2 rounded-[12px] border px-4 py-2.5 text-[13.5px] font-bold transition-all cursor-pointer ${
              activeParts.length > 0
                ? "border-[#009339] bg-[#eef9ea] text-[#009339]"
                : "border-[#d4e3d7] bg-white text-[#022f3a] hover:border-[#7ed957]"
            }`}
          >
            <Filter className="w-4 h-4" />
            <span>Filter</span>
            {activeParts.length > 0 && (
              <span className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#009339] px-1.5 text-[11px] font-extrabold text-white">
                {activeParts.length}
              </span>
            )}
          </button>

          {/* Anchored Popover */}
          {isOpen && (
            <section
              role="dialog"
              aria-label="Filter transaksi"
              className="absolute left-0 top-[calc(100%+8px)] z-30 w-[330px] sm:w-[370px] max-h-[75vh] flex flex-col rounded-[20px] border border-[#dce8de] bg-white shadow-[0_18px_48px_rgba(2,47,58,0.16)] overflow-hidden animate-fadeIn"
            >
              {/* Popover Header */}
              <div className="flex items-start justify-between px-5 pt-4 pb-3 border-b border-[#edf3ee]">
                <div>
                  <span className="block text-[10px] font-extrabold tracking-[0.09em] uppercase text-[#009339]">
                    PENYARINGAN DATA
                  </span>
                  <h3 className="font-raleway text-[16px] font-bold text-[#022f3a]">
                    Filter transaksi
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Tutup filter"
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#5c7579] hover:bg-[#f2f7f3] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Popover Body */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
                <div>
                  <label
                    htmlFor="riwayat-filter-mode"
                    className="block text-[12.5px] font-bold text-[#022f3a] mb-1.5"
                  >
                    Filter transaksi berdasarkan:
                  </label>
                  <select
                    id="riwayat-filter-mode"
                    value={draftMode}
                    onChange={(e) => {
                      const val = e.target.value as FilterPeriodMode;
                      setDraftMode(val);
                      if (val === "month" || val === "year") {
                        setDraftYear(availableYears[0] || new Date().getFullYear());
                      }
                    }}
                    className="w-full rounded-[12px] border border-[#d6e4d9] bg-white px-3.5 py-2.5 text-[13.5px] font-medium text-[#022f3a] focus:outline-none focus:border-[#009339]"
                  >
                    <option value="">Pilih jenis penyaringan</option>
                    <option value="date">Tanggal</option>
                    <option value="month">Bulan</option>
                    <option value="year">Tahun</option>
                    <option value="range">Rentang Tanggal</option>
                  </select>
                </div>

                {draftMode === "date" && (
                  <div>
                    <label
                      htmlFor="riwayat-filter-date"
                      className="block text-[12.5px] font-bold text-[#022f3a] mb-1.5"
                    >
                      Tanggal
                    </label>
                    <input
                      id="riwayat-filter-date"
                      type="date"
                      value={draftDate}
                      onChange={(e) => setDraftDate(e.target.value)}
                      className="w-full rounded-[12px] border border-[#d6e4d9] bg-white px-3.5 py-2.5 text-[13.5px] text-[#022f3a] focus:outline-none focus:border-[#009339]"
                    />
                  </div>
                )}

                {draftMode === "month" && (
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label
                        htmlFor="riwayat-filter-month"
                        className="block text-[12px] font-bold text-[#022f3a] mb-1.5"
                      >
                        Bulan
                      </label>
                      <select
                        id="riwayat-filter-month"
                        value={draftMonth}
                        onChange={(e) => setDraftMonth(Number(e.target.value))}
                        className="w-full rounded-[12px] border border-[#d6e4d9] bg-white px-3 py-2 text-[13px] text-[#022f3a] focus:outline-none focus:border-[#009339]"
                      >
                        {MONTH_NAMES_FULL.map((name, idx) => (
                          <option key={name} value={idx + 1}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor="riwayat-filter-month-year"
                        className="block text-[12px] font-bold text-[#022f3a] mb-1.5"
                      >
                        Tahun
                      </label>
                      <select
                        id="riwayat-filter-month-year"
                        value={draftYear}
                        onChange={(e) => setDraftYear(Number(e.target.value))}
                        className="w-full rounded-[12px] border border-[#d6e4d9] bg-white px-3 py-2 text-[13px] text-[#022f3a] focus:outline-none focus:border-[#009339]"
                      >
                        {availableYears.map((yr) => (
                          <option key={yr} value={yr}>
                            {yr}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                {draftMode === "year" && (
                  <div>
                    <label
                      htmlFor="riwayat-filter-year"
                      className="block text-[12.5px] font-bold text-[#022f3a] mb-1.5"
                    >
                      Tahun
                    </label>
                    <select
                      id="riwayat-filter-year"
                      value={draftYear}
                      onChange={(e) => setDraftYear(Number(e.target.value))}
                      className="w-full rounded-[12px] border border-[#d6e4d9] bg-white px-3.5 py-2.5 text-[13.5px] text-[#022f3a] focus:outline-none focus:border-[#009339]"
                    >
                      {availableYears.map((yr) => (
                        <option key={yr} value={yr}>
                          {yr}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {draftMode === "range" && (
                  <div className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label
                          htmlFor="riwayat-filter-from"
                          className="block text-[12px] font-bold text-[#022f3a] mb-1.5"
                        >
                          Dari
                        </label>
                        <input
                          id="riwayat-filter-from"
                          type="date"
                          value={draftFromDate}
                          onChange={(e) => setDraftFromDate(e.target.value)}
                          className="w-full rounded-[12px] border border-[#d6e4d9] bg-white px-3 py-2 text-[12.5px] text-[#022f3a] focus:outline-none focus:border-[#009339]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="riwayat-filter-to"
                          className="block text-[12px] font-bold text-[#022f3a] mb-1.5"
                        >
                          Sampai
                        </label>
                        <input
                          id="riwayat-filter-to"
                          type="date"
                          value={draftToDate}
                          onChange={(e) => setDraftToDate(e.target.value)}
                          className="w-full rounded-[12px] border border-[#d6e4d9] bg-white px-3 py-2 text-[12.5px] text-[#022f3a] focus:outline-none focus:border-[#009339]"
                        />
                      </div>
                    </div>
                    {isRangeInvalid && (
                      <p className="text-[12px] font-semibold text-[#dc2626]">
                        Tanggal mulai tidak boleh melebihi tanggal akhir.
                      </p>
                    )}
                  </div>
                )}

                <div>
                  <label
                    htmlFor="riwayat-filter-category"
                    className="block text-[12.5px] font-bold text-[#022f3a] mb-1.5"
                  >
                    Kategori Transaksi (opsional)
                  </label>
                  <select
                    id="riwayat-filter-category"
                    value={draftCategory}
                    onChange={(e) => setDraftCategory(e.target.value)}
                    className="w-full rounded-[12px] border border-[#d6e4d9] bg-white px-3.5 py-2.5 text-[13.5px] text-[#022f3a] focus:outline-none focus:border-[#009339]"
                  >
                    <option value="">Semua kategori</option>
                    {OFFICIAL_TRANSACTION_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Popover Footer */}
              <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-[#edf3ee] bg-[#fafdfa]">
                <button
                  type="button"
                  onClick={handleReset}
                  className="rounded-[10px] border border-[#d4e3d7] bg-white hover:bg-[#f2f7f3] px-3.5 py-2 text-[13px] font-bold text-[#022f3a] cursor-pointer"
                >
                  Reset
                </button>
                <button
                  type="button"
                  disabled={!canApply}
                  onClick={handleApply}
                  className="rounded-[10px] bg-[#7ed957] hover:bg-[#6fcb47] disabled:bg-[#dfe9e0] disabled:text-[#869c90] disabled:cursor-not-allowed px-4 py-2 text-[13px] font-bold text-[#022f3a] cursor-pointer transition-colors"
                >
                  Terapkan Filter
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Ringkasan Filter Aktif */}
        {activeParts.length > 0 && (
          <div className="inline-flex items-center gap-2 rounded-full border border-[#cbe4c7] bg-[#f1faed] px-3.5 py-1.5 text-[12px]">
            <span className="font-bold text-[#456d5c]">Filter aktif</span>
            <span className="font-semibold text-[#022f3a]">
              {activeParts.join(" + ")}
            </span>
            <button
              type="button"
              onClick={handleReset}
              aria-label="Hapus semua filter aktif"
              className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-[#dcecd8] text-[#022f3a] hover:bg-[#7ed957] cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}
      </div>

      {/* Right: Download .pdf */}
      <button
        type="button"
        onClick={onDownloadPdf}
        className="inline-flex items-center gap-2 rounded-[12px] bg-[#022f3a] hover:bg-[#05414f] text-white px-4 py-2.5 text-[13.5px] font-bold shadow-[0_6px_16px_rgba(2,47,58,0.12)] transition-all cursor-pointer"
      >
        <Download className="w-4 h-4 text-[#7ed957]" />
        <span>Download .pdf</span>
      </button>
    </div>
  );
};
