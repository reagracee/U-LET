"use client";

import React from "react";

interface SubscriptionCalendarWidgetProps {
  onManage: () => void;
}

export const SubscriptionCalendarWidget: React.FC<SubscriptionCalendarWidgetProps> = ({
  onManage,
}) => {
  // Tanggal jatuh tempo subscription di bulan November (18 Netflix, 21 Spotify, 25 Notion)
  const dueDates = [18, 21, 25];
  const today = 16;

  // Hari-hari dalam bulan (1 - 30)
  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <section className="bg-white border border-[#e0eae1] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
      <div>
        {/* Header (WF 5: Subscription Reminder) */}
        <div className="flex items-start justify-between mb-3.5">
          <div>
            <h3 className="text-sm font-bold text-[#022f3a] font-display">Subscription reminder</h3>
            <p className="text-[11px] text-[#71858a]">Kalender tenggat tagihan berulang.</p>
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
          <strong className="text-[#022f3a] font-bold">November 2026</strong>
          <span className="text-[10px] text-[#009339] font-bold bg-[#e1f6d8] px-2 py-0.5 rounded-full">
            3 tagihan terjadwal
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
            const isDue = dueDates.includes(day);
            const isToday = day === today;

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
      <div className="mt-4 pt-3 border-t border-[#edf2ed] flex flex-wrap items-center justify-between text-[10px] text-[#71858a]">
        <span className="flex items-center gap-1.5">
          <i className="w-2 h-2 rounded-full bg-[#f5c85b] inline-block" />
          Jatuh tempo subscription
        </span>
        <span className="font-semibold text-[#022f3a]">Netflix · Spotify · Notion</span>
      </div>
    </section>
  );
};

export default SubscriptionCalendarWidget;
