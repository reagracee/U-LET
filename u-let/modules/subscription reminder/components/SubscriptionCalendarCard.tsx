"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronLeft, ChevronRight, X, Check } from "lucide-react";
import { SubscriptionItem } from "../types";
import {
  addDays,
  formatMonthYear,
  formatRupiah,
  formatShortDate,
  toIsoDate,
} from "../utils/subscription-helpers";

interface SubscriptionCalendarCardProps {
  subscriptions: SubscriptionItem[];
  calendarMonth: Date;
  selectedDateKey: string | null;
  todayDate: Date;
  onChangeMonth: (nextMonth: Date) => void;
  onSelectDateKey: (dateKey: string | null) => void;
}

const MONTH_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const WEEKDAYS = ["Min", "Sen", "Sel", "Rab", "Kam", "Jum", "Sab"];

export function SubscriptionCalendarCard({
  subscriptions,
  calendarMonth,
  selectedDateKey,
  todayDate,
  onChangeMonth,
  onSelectDateKey,
}: SubscriptionCalendarCardProps) {
  const [isMonthPickerOpen, setIsMonthPickerOpen] = useState(false);
  const [draftYearInput, setDraftYearInput] = useState<string | null>(null);
  const yearInput = draftYearInput ?? String(calendarMonth.getFullYear());

  const pickerRef = useRef<HTMLDivElement>(null);
  const datePopoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        isMonthPickerOpen &&
        pickerRef.current &&
        !pickerRef.current.contains(target as Node) &&
        !target?.closest("#monthPickerTrigger")
      ) {
        setIsMonthPickerOpen(false);
      }

      if (
        selectedDateKey &&
        datePopoverRef.current &&
        !datePopoverRef.current.contains(target as Node) &&
        !target?.closest("[data-calendar-day]")
      ) {
        onSelectDateKey(null);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (isMonthPickerOpen) setIsMonthPickerOpen(false);
        else if (selectedDateKey) onSelectDateKey(null);
      }
    };

    document.addEventListener("mousedown", handleOutside);
    window.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      window.removeEventListener("keydown", handleKey);
    };
  }, [isMonthPickerOpen, selectedDateKey, onSelectDateKey]);

  const year = calendarMonth.getFullYear();
  const month = calendarMonth.getMonth();
  const todayIso = toIsoDate(todayDate);

  // Map tanggal -> daftar langganan jatuh tempo (sorted by name)
  const dueMap = new Map<string, SubscriptionItem[]>();
  for (const sub of subscriptions) {
    if (!sub.active) continue;
    const arr = dueMap.get(sub.dueDate) || [];
    arr.push(sub);
    dueMap.set(sub.dueDate, arr);
  }
  dueMap.forEach((arr) =>
    arr.sort((a, b) => a.name.localeCompare(b.name))
  );

  // Build stable 42-cell grid (6 minggu x 7 hari)
  const firstDay = new Date(year, month, 1);
  const gridStart = new Date(year, month, 1 - firstDay.getDay());
  const cells = Array.from({ length: 42 }, (_, idx) => {
    const dt = addDays(gridStart, idx);
    const key = toIsoDate(dt);
    return {
      date: dt,
      key,
      dayNumber: dt.getDate(),
      outside: dt.getMonth() !== month,
      isToday: key === todayIso,
      dueItems: dueMap.get(key) || [],
    };
  });

  const handleYearApply = (raw: string) => {
    setDraftYearInput(raw);
    const parsed = parseInt(raw, 10);
    if (!Number.isNaN(parsed) && parsed >= 1900 && parsed <= 2100) {
      setDraftYearInput(null);
      onChangeMonth(new Date(parsed, month, 1));
    }
  };

  const handleSelectMonthIndex = (mIdx: number) => {
    const y = Math.max(1900, Math.min(2100, parseInt(yearInput, 10) || year));
    setDraftYearInput(null);
    onChangeMonth(new Date(y, mIdx, 1));
    setIsMonthPickerOpen(false);
    onSelectDateKey(null);
  };

  const selectedItems = selectedDateKey ? dueMap.get(selectedDateKey) || [] : [];
  const selectedTotal = selectedItems.reduce((s, item) => s + item.amount, 0);
  const selectedDateParsed = selectedDateKey
    ? (() => {
        const [yy, mm, dd] = selectedDateKey.split("-").map(Number);
        return new Date(yy, mm - 1, dd);
      })()
    : null;

  return (
    <article
      aria-label="Kalender jatuh tempo langganan"
      className="relative flex flex-col justify-center overflow-hidden rounded-[18px] border border-[#b7d8c5] p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.58),0_9px_20px_rgba(2,47,58,0.065)] sm:p-5"
      style={{
        background:
          "linear-gradient(145deg, #edf6e9 0%, #dcefe2 52%, #d0e9e1 100%)",
      }}
    >
      {/* Calendar Header Bar */}
      <div
        className="relative mb-3 flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-white shadow-[0_5px_12px_rgba(0,110,55,0.15)]"
        style={{
          background:
            "linear-gradient(110deg, #007f3d 0%, #009339 70%, #168f62 100%)",
        }}
      >
        <div className="relative flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            aria-label="Bulan sebelumnya"
            onClick={() => {
              onSelectDateKey(null);
              setDraftYearInput(null);
              setIsMonthPickerOpen(false);
              onChangeMonth(new Date(year, month - 1, 1));
            }}
            className="grid h-6 w-6 place-items-center rounded-lg border border-white/35 bg-white/15 text-white transition hover:bg-white/25 active:scale-95"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <button
            id="monthPickerTrigger"
            type="button"
            onClick={() => {
              onSelectDateKey(null);
              setDraftYearInput(null);
              setIsMonthPickerOpen((prev) => !prev);
            }}
            aria-expanded={isMonthPickerOpen}
            className="rounded-lg px-2 py-1 font-heading text-sm font-extrabold tracking-tight text-white transition hover:bg-white/15 sm:text-base"
          >
            {formatMonthYear(calendarMonth)}
          </button>

          <button
            type="button"
            aria-label="Bulan berikutnya"
            onClick={() => {
              onSelectDateKey(null);
              setDraftYearInput(null);
              setIsMonthPickerOpen(false);
              onChangeMonth(new Date(year, month + 1, 1));
            }}
            className="grid h-6 w-6 place-items-center rounded-lg border border-white/35 bg-white/15 text-white transition hover:bg-white/25 active:scale-95"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>

          {/* Month & Year Picker Popover */}
          {isMonthPickerOpen && (
            <div
              ref={pickerRef}
              role="dialog"
              aria-label="Pilih bulan dan tahun"
              className="absolute top-full left-0 z-30 mt-2.5 w-[245px] rounded-[14px] border border-[#dce8de] bg-white p-3 text-[#022f3a] shadow-[0_18px_42px_rgba(2,47,58,0.19)] sm:left-1/2 sm:-translate-x-1/2"
            >
              <div className="mb-2.5 flex items-center justify-between border-b border-[#edf2ed] pb-2.5">
                <span className="text-[10px] font-extrabold text-[#6f8581]">
                  Tahun
                </span>
                <input
                  type="number"
                  min={1900}
                  max={2100}
                  value={yearInput}
                  onChange={(e) => handleYearApply(e.target.value)}
                  className="h-8 w-20 rounded-lg border border-[#dce8de] bg-[#f9fcf8] px-2 text-center text-xs font-extrabold text-[#022f3a] focus:border-[#009339] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-4 gap-1.5">
                {MONTH_SHORT.map((mLabel, mIdx) => {
                  const isActiveMonth = mIdx === month;
                  return (
                    <button
                      key={mLabel}
                      type="button"
                      onClick={() => handleSelectMonthIndex(mIdx)}
                      className={`h-8 rounded-lg border text-[10px] font-extrabold transition ${
                        isActiveMonth
                          ? "border-[#009339] bg-[#009339] text-white"
                          : "border-transparent bg-[#f4f8f2] text-[#536f68] hover:border-[#c7e3bf] hover:bg-[#e8f5e2]"
                      }`}
                    >
                      {mLabel}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <span className="rounded-full border border-white/45 bg-white/20 px-2.5 py-1 text-[9px] font-black tracking-wide whitespace-nowrap text-white">
          {subscriptions.length} TAGIHAN AKTIF
        </span>
      </div>

      {/* 7x6 Calendar Grid */}
      <div className="grid grid-cols-7 gap-1.5 text-center" role="grid">
        {WEEKDAYS.map((dayName) => (
          <span
            key={dayName}
            role="columnheader"
            className="py-1 text-[10px] font-black text-[#426e5d]"
          >
            {dayName}
          </span>
        ))}

        {cells.map((cell) => {
          const hasDue = cell.dueItems.length > 0;
          const isSelected = selectedDateKey === cell.key;

          // Aturan visual marker sesuai WF 13 & MU 13 Rev7:
          // - Tanggal jatuh tempo: fill penuh #7ed957 + border #29964d + teks #073c2b
          // - Hari ini saja: outline #428696 (tanpa background fill)
          // - Hari ini + jatuh tempo: keep #7ed957 fill + outline #428696
          // - Selected: bg #009339 text white
          let cellClass =
            "border border-[#2d744e]/10 bg-white/30 text-[#204e40] hover:bg-white/60";
          if (cell.outside) {
            cellClass =
              "border border-transparent bg-transparent text-[#91aaa0] font-medium hover:bg-white/25";
          }
          if (hasDue) {
            cellClass =
              "border border-[#29964d] bg-[#7ed957] text-[#073c2b] font-black shadow-[0_2px_7px_rgba(0,125,57,0.15)] hover:brightness-95";
          }
          if (isSelected) {
            cellClass =
              "border border-[#006e36] bg-[#009339] text-white font-black shadow-[0_4px_12px_rgba(0,147,57,0.24)]";
          }

          const todayOutline = cell.isToday
            ? "outline outline-[3px] -outline-offset-[3px] outline-[#428696] z-[2]"
            : "";

          return (
            <button
              key={cell.key}
              type="button"
              role="gridcell"
              data-calendar-day={cell.key}
              onClick={() =>
                onSelectDateKey(
                  selectedDateKey === cell.key ? null : cell.key
                )
              }
              aria-label={`${formatShortDate(cell.date)}${
                cell.isToday ? ", hari ini" : ""
              }${hasDue ? `, ${cell.dueItems.length} tagihan` : ""}`}
              aria-selected={isSelected}
              className={`relative flex h-9 w-full items-center justify-center rounded-[10px] text-[11px] font-bold transition ${cellClass} ${todayOutline}`}
            >
              <span>{cell.dayNumber}</span>
            </button>
          );
        })}
      </div>

      {/* Popover Rincian Tanggal: anchored DI DALAM card kalender sesuai WF 13 & MU 13 Rev6/7 */}
      {selectedDateKey && selectedDateParsed && (
        <div
          ref={datePopoverRef}
          role="dialog"
          aria-label="Rincian tagihan tanggal terpilih"
          className="absolute right-3 bottom-3 left-3 z-20 mx-auto max-h-[260px] w-[min(350px,calc(100%-24px))] overflow-y-auto rounded-[17px] border border-[#dce8de] bg-white p-4 text-[#022f3a] shadow-[0_22px_60px_rgba(2,47,58,0.2)] sm:top-16 sm:right-auto sm:bottom-auto sm:left-4"
        >
          <div className="mb-2.5 flex items-start justify-between gap-3">
            <div>
              <strong className="block font-heading text-sm font-extrabold text-[#022f3a]">
                {formatShortDate(selectedDateParsed)}
              </strong>
              <small className="mt-0.5 block text-[10px] text-[#80928e]">
                {selectedItems.length > 0
                  ? `${selectedItems.length} langganan jatuh tempo · Total ${formatRupiah(
                      selectedTotal
                    )}`
                  : "Tidak ada jadwal penagihan"}
              </small>
            </div>
            <button
              type="button"
              onClick={() => onSelectDateKey(null)}
              aria-label="Tutup"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[#e1eae0] bg-white text-[#6b8081] hover:bg-[#f2f7f1]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {selectedItems.length === 0 ? (
            <div className="flex flex-col items-center py-3 text-center">
              <span className="mb-1.5 grid h-8 w-8 place-items-center rounded-xl bg-[#eff7eb] text-[#34844a]">
                <Check className="h-4 w-4 stroke-[2.5]" />
              </span>
              <strong className="text-xs font-bold text-[#42615d]">
                Tidak ada tagihan
              </strong>
              <small className="mt-0.5 max-w-[230px] text-[10px] leading-snug text-[#80928e]">
                Belum ada langganan yang jatuh tempo pada tanggal ini.
              </small>
            </div>
          ) : (
            <div className="divide-y divide-[#edf2ed]">
              {selectedItems.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <div className="min-w-0">
                    <span className="block truncate text-xs font-extrabold text-[#022f3a]">
                      {sub.name}
                    </span>
                    <small className="mt-0.5 block truncate text-[10px] text-[#82938f]">
                      {sub.cycle} · {sub.source || "Sumber dana belum ditentukan"}
                    </small>
                  </div>
                  <span className="shrink-0 text-xs font-black text-[#009339]">
                    {formatRupiah(sub.amount)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </article>
  );
}
