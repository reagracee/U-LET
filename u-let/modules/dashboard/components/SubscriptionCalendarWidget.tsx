"use client";

import React, { useEffect, useState } from "react";
import { DashboardSubscriptionItem } from "../types";

interface SubscriptionCalendarWidgetProps {
  subscriptions?: DashboardSubscriptionItem[];
  onManage: () => void;
}

export const SubscriptionCalendarWidget: React.FC<SubscriptionCalendarWidgetProps> = ({
  subscriptions = [],
  onManage,
}) => {
  const [calendarInfo, setCalendarInfo] = useState({
    year: 2026,
    month: 11,
    todayDay: 0,
    daysInMonth: 31,
    monthLabel: "Desember 2026",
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
        daysInMonth: totalDays,
        monthLabel: label,
      });
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const { year, month, todayDay, daysInMonth, monthLabel } = calendarInfo;

  const dueDaysInCurrentMonth = new Set<number>();
  const namesInCurrentMonth: string[] = [];

  for (const sub of subscriptions) {
    const parts = sub.dueDate.split("-").map(Number);
    if (parts.length === 3 && parts[0] === year && parts[1] - 1 === month) {
      dueDaysInCurrentMonth.add(parts[2]);
      namesInCurrentMonth.push(sub.name);
    }
  }

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);

  return (
    <section className="bg-white border border-[#e0eae1] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
      <div>
        {/* Header (WF 5: Subscription Reminder) */}
        <div className="flex items-start justify-between mb-3.5">
          <div>
            <h3 className="text-sm font-bold text-[#022f3a] font-display">
              Subscription reminder
            </h3>
            <p className="text-[11px] text-[#71858a]">
              Kalender tenggat tagihan berulang.
            </p>
          </div>
          <button
            type="button"
            onClick={onManage}
            className="text-[11px] font-bold text-[#009339] hover:underline cursor-pointer"
          >
            Kelola ↗
          </button>
        </div>

        {/* Calendar Top info */}
        <div className="flex items-center justify-between text-xs py-2 px-3 rounded-xl bg-[#f7faf5] border border-[#e6eee5] mb-3">
          <strong className="text-[#022f3a] font-bold">{monthLabel}</strong>
          <span className="text-[10px] text-[#009339] font-bold bg-[#e1f6d8] px-2 py-0.5 rounded-full">
            {subscriptions.length} tagihan aktif
          </span>
        </div>

        {/* Calendar Weekday Names */}
        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-[#869698] mb-1.5">
          <span>Min</span>
          <span>Sen</span>
          <span>Sel</span>
          <span>Rab</span>
          <span>Kam</span>
          <span>Jum</span>
          <span>Sab</span>
        </div>

        {/* Calendar Days Grid */}
        <div className="grid grid-cols-7 gap-1 text-center text-xs">
          {days.map((day) => {
            const isDue = dueDaysInCurrentMonth.has(day);
            const isToday = day === todayDay;

            return (
              <span
                key={day}
                className={`h-7 rounded-lg grid place-items-center text-[11px] transition-all font-semibold ${
                  isToday
                    ? "bg-[#022f3a] text-white font-bold ring-2 ring-[#7ed957]"
                    : isDue
                    ? "bg-[#fff3ce] text-[#946800] font-black border border-[#f5c85b]"
                    : "text-[#546b6e] hover:bg-[#f1f5ee]"
                }`}
              >
                {day}
              </span>
            );
          })}
        </div>
      </div>

      {/* Legend Footer */}
      <div className="mt-4 pt-3 border-t border-[#edf2ed] flex flex-wrap items-center justify-between gap-2 text-[10px] text-[#71858a]">
        <span className="flex items-center gap-1.5">
          <i className="w-2 h-2 rounded-full bg-[#f5c85b] inline-block" />
          Jatuh tempo subscription
        </span>
        <span className="font-semibold text-[#022f3a] truncate max-w-[190px]">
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
    </section>
  );
};

export default SubscriptionCalendarWidget;
