"use client";

import React, { useEffect, useState } from "react";
import { DashboardSubscriptionItem } from "../types";

interface SubscriptionCalendarWidgetProps {
  subscriptions?: DashboardSubscriptionItem[];
  onManage: () => void;
}

export const SubscriptionCalendarWidget: React.FC<
  SubscriptionCalendarWidgetProps
> = ({ subscriptions = [], onManage }) => {
  const [calendarInfo, setCalendarInfo] = useState({
    year: 2026,
    month: 11,
    todayDay: 0,
    firstWeekday: 0,
    daysInMonth: 31,
    monthLabel: "",
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Jakarta",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
      }).formatToParts(new Date());
      const y = Number(parts.find((p) => p.type === "year")?.value || 2026);
      const m = Number(parts.find((p) => p.type === "month")?.value || 12) - 1;
      const d = Number(parts.find((p) => p.type === "day")?.value || 1);
      const totalDays = new Date(y, m + 1, 0).getDate();
      const firstWeekday = new Date(Date.UTC(y, m, 1)).getUTCDay();
      const label = new Date(Date.UTC(y, m, 15, 12, 0, 0)).toLocaleDateString(
        "id-ID",
        {
          timeZone: "Asia/Jakarta",
          month: "long",
          year: "numeric",
        }
      );
      setCalendarInfo({
        year: y,
        month: m,
        todayDay: d,
        firstWeekday,
        daysInMonth: totalDays,
        monthLabel: label,
      });
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const { year, month, todayDay, firstWeekday, daysInMonth, monthLabel } =
    calendarInfo;

  const dueDaysInCurrentMonth = new Set<number>();
  const namesInCurrentMonth: string[] = [];

  for (const sub of subscriptions) {
    const parts = sub.dueDate.split("-").map(Number);
    if (parts.length === 3 && parts[0] === year && parts[1] - 1 === month) {
      dueDaysInCurrentMonth.add(parts[2]);
      namesInCurrentMonth.push(sub.name);
    }
  }

  const prevMonthDays = new Date(year, month, 0).getDate();
  const leadingMuted = Array.from({ length: firstWeekday }, (_, i) => ({
    day: prevMonthDays - firstWeekday + 1 + i,
    muted: true,
  }));
  const currentMonthCells = Array.from({ length: daysInMonth }, (_, i) => ({
    day: i + 1,
    muted: false,
  }));
  const totalSoFar = leadingMuted.length + currentMonthCells.length;
  const trailingCount = (7 - (totalSoFar % 7)) % 7;
  const trailingMuted = Array.from({ length: trailingCount }, (_, i) => ({
    day: i + 1,
    muted: true,
  }));
  const cells = [...leadingMuted, ...currentMonthCells, ...trailingMuted];

  return (
    <section className="bg-white/85 border border-[#dce7dc] rounded-[18px] p-4 sm:p-[17px] shadow-[0_8px_22px_rgba(2,47,58,0.035)] flex flex-col justify-between min-w-0">
      <div>
        {/* Header (MU 5 .dash-panel-head) */}
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div>
            <h3 className="text-[15px] font-extrabold text-[#022f3a] font-heading">
              Subscription reminder
            </h3>
            <p className="text-[10.5px] text-[#829292] mt-0.5">
              Kalender tenggat tagihan berulang.
            </p>
          </div>
          <button
            type="button"
            onClick={onManage}
            className="text-[11px] font-extrabold text-[#19804c] hover:underline whitespace-nowrap cursor-pointer"
          >
            Kelola ↗
          </button>
        </div>

        {/* Mint Calendar Container matching MU 5 .calendar-widget */}
        <div
          className="rounded-[17px] border border-[#b7d8c5] p-[13px] shadow-[inset_0_1px_0_rgba(255,255,255,0.58),0_9px_20px_rgba(2,47,58,0.065)]"
          style={{
            background:
              "linear-gradient(145deg, #edf6e9 0%, #dcefe2 52%, #d0e9e1 100%)",
          }}
        >
          {/* Dark Emerald Calendar Header Bar (.calendar-top) */}
          <div
            className="flex items-center justify-between text-white px-3 py-2.5 rounded-[12px] mb-[11px] shadow-[0_5px_12px_rgba(0,110,55,0.15)]"
            style={{
              background:
                "linear-gradient(110deg, #007f3d 0%, #009339 70%, #168f62 100%)",
            }}
          >
            <strong className="font-heading text-xs font-extrabold text-white">
              {monthLabel || "Kalender"}
            </strong>
            <span className="text-[10px] text-[#174b31] font-extrabold bg-[#c9f3a8] px-2.5 py-1 rounded-[9px]">
              {subscriptions.length} tagihan terjadwal
            </span>
          </div>

          {/* Weekday Names */}
          <div className="grid grid-cols-7 gap-[5px] text-center text-[9px] font-black text-[#426e5d] pb-1.5">
            <span>Min</span>
            <span>Sen</span>
            <span>Sel</span>
            <span>Rab</span>
            <span>Kam</span>
            <span>Jum</span>
            <span>Sab</span>
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-[5px] text-center">
            {cells.map((cell, index) => {
              const isDue = !cell.muted && dueDaysInCurrentMonth.has(cell.day);
              const isToday = !cell.muted && cell.day === todayDay;

              return (
                <span
                  key={`${index}-${cell.day}-${cell.muted ? "m" : "c"}`}
                  className={`relative h-[30px] rounded-[9px] grid place-items-center text-[10px] transition-all ${
                    cell.muted
                      ? "bg-transparent text-[#91aaa0] font-semibold"
                      : isDue
                      ? "bg-[#7ed957] border border-[#29964d] text-[#073c2b] font-black shadow-[0_3px_9px_rgba(0,125,57,0.19)]"
                      : isToday
                      ? "bg-[#e2f0ef] border-[1.5px] border-[#428696] text-[#1f5962] font-black"
                      : "bg-white/30 border border-[#2d744e]/10 text-[#204e40] font-bold"
                  }`}
                >
                  {cell.day}
                  {isDue && (
                    <span className="absolute bottom-[3px] w-1 h-1 rounded-full bg-[#06462d]" />
                  )}
                </span>
              );
            })}
          </div>

          {/* Legend Footer */}
          <div className="mt-2.5 pt-2.5 border-t border-[#2d744e]/15 flex flex-wrap items-center justify-between gap-2 text-[9px] font-extrabold text-[#315f60]">
            <span className="flex items-center gap-1.5">
              <i className="w-[7px] h-[7px] rounded-full bg-[#009339] inline-block shadow-[0_0_0_3px_rgba(0,147,57,0.1)]" />
              Jatuh tempo subscription
            </span>
            <span className="text-[#204e40] truncate max-w-[190px]">
              {namesInCurrentMonth.length > 0
                ? namesInCurrentMonth.slice(0, 3).join(" · ")
                : subscriptions.length > 0
                ? subscriptions
                    .slice(0, 3)
                    .map((s) => s.name)
                    .join(" · ")
                : "Belum ada langganan"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SubscriptionCalendarWidget;
