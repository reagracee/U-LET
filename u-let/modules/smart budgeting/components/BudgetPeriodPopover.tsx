"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Check,
} from "lucide-react";
import { BudgetPeriodType } from "../types";

interface BudgetPeriodPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  currentPeriode: BudgetPeriodType;
  currentYear: number;
  currentMonth: number;
  currentWeek?: number;
  onApplyPeriod: (
    periode: BudgetPeriodType,
    year: number,
    month: number,
    week?: number
  ) => void;
}

const MONTHS = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

export function BudgetPeriodPopover({
  isOpen,
  onClose,
  currentPeriode,
  currentYear,
  currentMonth,
  currentWeek = 1,
  onApplyPeriod,
}: BudgetPeriodPopoverProps) {
  const [draftPeriode, setDraftPeriode] =
    useState<BudgetPeriodType>(currentPeriode);
  const [draftYear, setDraftYear] = useState<number>(currentYear);
  const [draftMonth, setDraftMonth] = useState<number>(currentMonth);
  const [draftWeek, setDraftWeek] = useState<number>(currentWeek);
  const [isDraggingWeek, setIsDraggingWeek] = useState(false);

  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setDraftPeriode(currentPeriode);
      setDraftYear(currentYear);
      setDraftMonth(currentMonth);
      setDraftWeek(currentWeek || 1);
    }
  }, [isOpen, currentPeriode, currentYear, currentMonth, currentWeek]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    }
    function handleMouseUp() {
      setIsDraggingWeek(false);
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      window.addEventListener("mouseup", handleMouseUp);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const daysInMonth = new Date(Date.UTC(draftYear, draftMonth, 0)).getUTCDate();

  const handlePrevMonth = () => {
    if (draftMonth === 1) {
      setDraftMonth(12);
      setDraftYear((prev) => prev - 1);
    } else {
      setDraftMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (draftMonth === 12) {
      setDraftMonth(1);
      setDraftYear((prev) => prev + 1);
    } else {
      setDraftMonth((prev) => prev + 1);
    }
  };

  const handleApply = () => {
    onApplyPeriod(
      draftPeriode,
      draftYear,
      draftMonth,
      draftPeriode === "WEEKLY" ? draftWeek : undefined
    );
    onClose();
  };

  const monthName = MONTHS[draftMonth - 1];
  let previewText = `${monthName} ${draftYear}`;
  if (draftPeriode === "WEEKLY") {
    const startDay = (draftWeek - 1) * 7 + 1;
    const endDay = Math.min(draftWeek * 7, daysInMonth);
    previewText = `Minggu ${draftWeek} (${startDay}–${endDay} ${monthName.slice(
      0,
      3
    )} ${draftYear})`;
  }

  return (
    <div
      ref={popoverRef}
      className="absolute right-0 top-full z-40 mt-2 w-80 rounded-3xl border border-[#dce8e2] bg-white p-5 shadow-2xl shadow-[#022f3a]/15 sm:w-96"
    >
      {/* Segmented Control: Bulanan | Mingguan */}
      <div className="flex rounded-xl bg-[#edf4ed] p-1 text-xs font-bold">
        <button
          type="button"
          onClick={() => setDraftPeriode("MONTHLY")}
          className={`flex-1 rounded-lg py-2 transition ${
            draftPeriode === "MONTHLY"
              ? "bg-white font-extrabold text-[#022f3a] shadow-xs"
              : "text-[#62777b] hover:text-[#022f3a]"
          }`}
        >
          Bulanan
        </button>
        <button
          type="button"
          onClick={() => setDraftPeriode("WEEKLY")}
          className={`flex-1 rounded-lg py-2 transition ${
            draftPeriode === "WEEKLY"
              ? "bg-white font-extrabold text-[#022f3a] shadow-xs"
              : "text-[#62777b] hover:text-[#022f3a]"
          }`}
        >
          Mingguan
        </button>
      </div>

      {/* Month & Year Navigation Row */}
      <div className="mt-4 flex items-center justify-between border-y border-[#edf2ec] py-2.5">
        <button
          type="button"
          onClick={handlePrevMonth}
          className="grid h-8 w-8 place-items-center rounded-xl text-[#526a6d] hover:bg-[#edf5e8]"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2">
          <select
            value={draftMonth}
            onChange={(e) => setDraftMonth(parseInt(e.target.value, 10))}
            className="rounded-lg border border-[#dce8e2] bg-white px-2.5 py-1 text-xs font-extrabold text-[#022f3a] focus:outline-none"
          >
            {MONTHS.map((m, idx) => (
              <option key={m} value={idx + 1}>
                {m}
              </option>
            ))}
          </select>

          <select
            value={draftYear}
            onChange={(e) => setDraftYear(parseInt(e.target.value, 10))}
            className="rounded-lg border border-[#dce8e2] bg-white px-2.5 py-1 text-xs font-extrabold text-[#022f3a] focus:outline-none"
          >
            {[2024, 2025, 2026, 2027, 2028].map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleNextMonth}
          className="grid h-8 w-8 place-items-center rounded-xl text-[#526a6d] hover:bg-[#edf5e8]"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {draftPeriode === "MONTHLY" ? (
        <div className="py-6 text-center">
          <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-[#edf8e9] text-[#009339]">
            <CalendarIcon className="h-6 w-6" />
          </div>
          <h4 className="mt-2 text-sm font-bold text-[#022f3a]">
            Mode Anggaran Bulanan
          </h4>
          <p className="mt-1 text-xs text-[#71858a]">
            Menampilkan ringkasan dan alokasi penuh untuk bulan {monthName}{" "}
            {draftYear}.
          </p>
        </div>
      ) : (
        <div className="mt-3 space-y-2 select-none">
          <div className="grid grid-cols-7 text-center text-[10px] font-extrabold uppercase text-[#71858a]">
            <span>Sen</span>
            <span>Sel</span>
            <span>Rab</span>
            <span>Kam</span>
            <span>Jum</span>
            <span>Sab</span>
            <span>Min</span>
          </div>

          <div className="space-y-1.5 pt-1">
            {[1, 2, 3, 4, 5].map((w) => {
              const startDay = (w - 1) * 7 + 1;
              if (startDay > daysInMonth) return null;
              const endDay = Math.min(w * 7, daysInMonth);
              const isSelected = draftWeek === w;

              return (
                <button
                  key={w}
                  type="button"
                  onMouseDown={() => {
                    setIsDraggingWeek(true);
                    setDraftWeek(w);
                  }}
                  onMouseEnter={() => {
                    if (isDraggingWeek) setDraftWeek(w);
                  }}
                  onClick={() => setDraftWeek(w)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-xs transition ${
                    isSelected
                      ? "border border-[#009339] bg-[#edf8e9] font-extrabold text-[#1a7437]"
                      : "border border-transparent bg-[#f9fbf8] text-[#526a6d] hover:bg-[#edf5e8]"
                  }`}
                >
                  <span>Minggu ke-{w}</span>
                  <span className="font-semibold text-[#81928d]">
                    Tgl {startDay} – {endDay}
                  </span>
                  {isSelected && <Check className="h-3.5 w-3.5 text-[#009339]" />}
                </button>
              );
            })}
          </div>
          <p className="text-center text-[10px] text-[#81928d]">
            Klik atau geser baris minggu untuk memilih rentang Senin–Minggu.
          </p>
        </div>
      )}

      <div className="mt-4 flex items-center justify-between border-t border-[#edf2ec] pt-3">
        <div className="text-[11px]">
          <span className="block text-[#81928d]">Pilihan:</span>
          <strong className="text-[#022f3a]">{previewText}</strong>
        </div>

        <button
          type="button"
          onClick={handleApply}
          className="rounded-xl bg-[#7ed957] px-4 py-2 text-xs font-extrabold text-[#063c43] shadow-xs transition hover:bg-[#8ee267] active:scale-95"
        >
          Terapkan
        </button>
      </div>
    </div>
  );
}
