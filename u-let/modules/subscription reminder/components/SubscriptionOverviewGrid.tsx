"use client";

import React from "react";
import { Layers, CreditCard, Clock } from "lucide-react";
import { SubscriptionItem } from "../types";
import { SubscriptionCalendarCard } from "./SubscriptionCalendarCard";
import {
  buildNotifyState,
  formatRupiah,
  formatShortDate,
  parseLocalDate,
} from "../utils/subscription-helpers";

interface SubscriptionOverviewGridProps {
  subscriptions: SubscriptionItem[];
  within30Items: SubscriptionItem[];
  calendarMonth: Date;
  selectedDateKey: string | null;
  todayDate: Date;
  onScrollToList: () => void;
  onOpenSummaryModal: () => void;
  onChangeMonth: (nextMonth: Date) => void;
  onSelectDateKey: (dateKey: string | null) => void;
}

export function SubscriptionOverviewGrid({
  subscriptions,
  within30Items,
  calendarMonth,
  selectedDateKey,
  todayDate,
  onScrollToList,
  onOpenSummaryModal,
  onChangeMonth,
  onSelectDateKey,
}: SubscriptionOverviewGridProps) {
  const total30 = within30Items.reduce((sum, s) => sum + s.amount, 0);
  const nearest = subscriptions[0] || null;
  const nearestDate = nearest ? parseLocalDate(nearest.dueDate) : null;
  const nearestState = nearest ? buildNotifyState(nearest, todayDate) : null;

  return (
    <section
      className="mb-5 grid grid-cols-1 items-stretch gap-4 lg:grid-cols-[minmax(265px,0.78fr)_minmax(440px,1.42fr)]"
      aria-label="Ringkasan dan kalender langganan"
    >
      {/* Kolom Kiri: 3 Metric Cards */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 lg:grid-cols-1 lg:grid-rows-3">
        {/* Metric Card 1: Langganan aktif -> scroll ke Section 2 */}
        <button
          type="button"
          onClick={onScrollToList}
          aria-label="Lihat daftar langganan aktif"
          className="relative flex min-h-[108px] w-full flex-col justify-center overflow-hidden rounded-[17px] border border-[#e0eae0] bg-white px-4 py-4 text-left shadow-[0_8px_22px_rgba(2,47,58,0.045)] transition hover:-translate-y-0.5 hover:border-[#c5dfbd] hover:shadow-[0_13px_28px_rgba(2,47,58,0.075)] active:scale-[0.99]"
        >
          <span className="pointer-events-none absolute -top-11 -right-10 h-24 w-24 rounded-full bg-[#7ed957]/10" />
          <div className="mb-2 flex items-center gap-2 text-[10px] font-extrabold tracking-wider text-[#71858a] uppercase">
            <span className="grid h-7 w-7 place-items-center rounded-[9px] bg-[#eff8eb] text-[#36804a]">
              <Layers className="h-4 w-4" />
            </span>
            <span>Langganan aktif</span>
          </div>
          <strong className="font-heading text-2xl font-extrabold tracking-tight text-[#022f3a] tabular-nums">
            {subscriptions.length}
          </strong>
          <span className="mt-1.5 text-[10px] font-medium text-[#819398]">
            Lihat semua langganan
          </span>
        </button>

        {/* Metric Card 2: Tagihan 30 hari ke depan -> buka Modal Rincian */}
        <button
          type="button"
          onClick={onOpenSummaryModal}
          aria-label="Lihat rincian tagihan 30 hari ke depan"
          className="relative flex min-h-[108px] w-full flex-col justify-center overflow-hidden rounded-[17px] border border-[#e0eae0] bg-white px-4 py-4 text-left shadow-[0_8px_22px_rgba(2,47,58,0.045)] transition hover:-translate-y-0.5 hover:border-[#c5dfbd] hover:shadow-[0_13px_28px_rgba(2,47,58,0.075)] active:scale-[0.99]"
        >
          <span className="pointer-events-none absolute -top-11 -right-10 h-24 w-24 rounded-full bg-[#7ed957]/10" />
          <div className="mb-2 flex items-center gap-2 text-[10px] font-extrabold tracking-wider text-[#71858a] uppercase">
            <span className="grid h-7 w-7 place-items-center rounded-[9px] bg-[#eff8eb] text-[#36804a]">
              <CreditCard className="h-4 w-4" />
            </span>
            <span>Tagihan 30 hari ke depan</span>
          </div>
          <strong className="truncate font-heading text-2xl font-extrabold tracking-tight text-[#022f3a] tabular-nums">
            {formatRupiah(total30)}
          </strong>
          <span className="mt-1.5 text-[10px] font-medium text-[#819398]">
            {within30Items.length} tagihan · lihat rincian
          </span>
        </button>

        {/* Metric Card 3: Jatuh tempo terdekat (tanpa aksi navigasi sesuai WF 13) */}
        <article
          aria-label="Jatuh tempo terdekat"
          className="relative flex min-h-[108px] flex-col justify-center overflow-hidden rounded-[17px] border border-[#e0eae0] bg-white px-4 py-4 text-left shadow-[0_8px_22px_rgba(2,47,58,0.045)]"
        >
          <span className="pointer-events-none absolute -top-11 -right-10 h-24 w-24 rounded-full bg-[#7ed957]/10" />
          <div className="mb-2 flex items-center gap-2 text-[10px] font-extrabold tracking-wider text-[#71858a] uppercase">
            <span className="grid h-7 w-7 place-items-center rounded-[9px] bg-[#eff8eb] text-[#36804a]">
              <Clock className="h-4 w-4" />
            </span>
            <span>Jatuh tempo terdekat</span>
          </div>
          <strong className="font-heading text-xl font-extrabold tracking-tight text-[#022f3a]">
            {nearestDate ? formatShortDate(nearestDate) : "—"}
          </strong>
          <span className="mt-1.5 truncate text-[10px] font-medium text-[#819398]">
            {nearest && nearestState
              ? `${nearest.name} · ${nearestState.label}`
              : "Belum ada jadwal"}
          </span>
        </article>
      </div>

      {/* Kolom Kanan: Kalender Langganan */}
      <SubscriptionCalendarCard
        subscriptions={subscriptions}
        calendarMonth={calendarMonth}
        selectedDateKey={selectedDateKey}
        todayDate={todayDate}
        onChangeMonth={onChangeMonth}
        onSelectDateKey={onSelectDateKey}
      />
    </section>
  );
}
