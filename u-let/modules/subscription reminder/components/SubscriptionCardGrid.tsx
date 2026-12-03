"use client";

import React from "react";
import { CalendarPlus } from "lucide-react";
import { SubscriptionItem } from "../types";
import {
  buildNotifyState,
  formatRupiah,
  formatShortDate,
  getContrastTextColor,
  normalizeHexColor,
  parseLocalDate,
} from "../utils/subscription-helpers";

interface SubscriptionCardGridProps {
  subscriptions: SubscriptionItem[];
  selectedCardId: string | null;
  busySubId: string | null;
  todayDate: Date;
  onSelectCard: (id: string) => void;
  onManage: (sub: SubscriptionItem) => void;
  onMarkPaid: (sub: SubscriptionItem) => void;
}

export function SubscriptionCardGrid({
  subscriptions,
  selectedCardId,
  busySubId,
  todayDate,
  onSelectCard,
  onManage,
  onMarkPaid,
}: SubscriptionCardGridProps) {

  return (
    <section
      id="subscriptionsSection"
      aria-labelledby="subscriptionsHeading"
      className="scroll-mt-24 overflow-hidden rounded-[20px] border border-[#deeadf] bg-white shadow-[0_13px_34px_rgba(2,47,58,0.075)]"
    >
      {/* Section Header Bar */}
      <header
        className="relative flex items-center justify-between gap-3 px-5 py-4 text-white"
        style={{
          background: "linear-gradient(105deg, #006c34, #009339)",
        }}
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-15"
          style={{
            backgroundImage: "radial-gradient(#fff 0.7px, transparent 0.7px)",
            backgroundSize: "13px 13px",
          }}
        />
        <h2
          id="subscriptionsHeading"
          className="relative z-10 font-heading text-lg font-extrabold tracking-tight text-white"
        >
          Langgananmu
        </h2>
        <span className="relative z-10 rounded-full border border-white/30 bg-white/15 px-3 py-1 text-[10px] font-black tracking-wide whitespace-nowrap text-white">
          {subscriptions.length} LANGGANAN AKTIF
        </span>
      </header>

      <div className="p-4 sm:p-5">
        {subscriptions.length === 0 ? (
          <div className="flex min-h-[240px] flex-col items-center justify-center gap-2 px-5 py-9 text-center">
            <span className="mb-1 grid h-[72px] w-[72px] place-items-center rounded-[22px] bg-gradient-to-br from-[#eef8e8] to-[#dff1e2] text-[#009339] shadow-[0_8px_20px_rgba(0,147,57,0.10)]">
              <CalendarPlus className="h-9 w-9 stroke-[1.8]" />
            </span>
            <strong className="font-heading text-base font-extrabold text-[#244c4b]">
              Belum ada langganan aktif
            </strong>
            <p className="text-xs text-[#82948d]">
              Tambahkan langganan untuk mulai mengatur pengingat.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
            {subscriptions.map((sub) => {
              const due = parseLocalDate(sub.dueDate) || todayDate;
              const state = buildNotifyState(sub, todayDate);
              const cardColor = normalizeHexColor(sub.color, "#E3404C");
              const cardText = getContrastTextColor(cardColor);
              const amountColor = normalizeHexColor(sub.amountColor, "#FFFFFF");
              const amountTagText = getContrastTextColor(amountColor);
              const isSelected = selectedCardId === sub.id;
              const isBusy = busySubId === sub.id;

              return (
                <article
                  key={sub.id}
                  onClick={() => onSelectCard(sub.id)}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelectCard(sub.id);
                    }
                  }}
                  role="group"
                  aria-label={`Langganan ${sub.name}`}
                  className={`flex cursor-pointer flex-col overflow-hidden rounded-[16px] border bg-white transition hover:-translate-y-0.5 hover:shadow-[0_15px_28px_rgba(2,47,58,0.1)] focus:outline-none ${
                    isSelected
                      ? "border-[#009339] shadow-[0_0_0_2px_rgba(0,147,57,0.16),0_12px_25px_rgba(2,47,58,0.07)]"
                      : "border-[#e0eae0] shadow-[0_7px_18px_rgba(2,47,58,0.045)]"
                  }`}
                >
                  {/* Bagian Atas (Colored Area) */}
                  <div
                    className="relative flex h-[116px] flex-col justify-between overflow-hidden px-4 py-3.5"
                    style={{
                      backgroundColor: cardColor,
                      color: cardText,
                    }}
                  >
                    {/* Ring dekoratif halus */}
                    <span
                      className="pointer-events-none absolute -top-20 -right-14 h-40 w-40 rounded-full border opacity-15"
                      style={{ borderColor: cardText }}
                    />
                    <span
                      className="pointer-events-none absolute -top-14 -right-9 h-28 w-28 rounded-full border opacity-15"
                      style={{ borderColor: cardText }}
                    />

                    <div className="relative z-10 flex items-start justify-between gap-2">
                      <h3
                        className="truncate font-heading text-base font-extrabold tracking-tight"
                        style={{ color: cardText }}
                      >
                        {sub.name}
                      </h3>
                      <span
                        className="shrink-0 rounded-full px-2.5 py-1 text-[9px] font-black whitespace-nowrap"
                        style={{
                          backgroundColor: amountColor,
                          color: amountTagText,
                        }}
                      >
                        {state.label}
                      </span>
                    </div>

                    <div
                      className="relative z-10 my-auto text-center font-heading text-[22px] font-extrabold tracking-tight tabular-nums"
                      style={{ color: amountColor }}
                    >
                      {formatRupiah(sub.amount)}
                    </div>
                  </div>

                  {/* Bagian Bawah (Information Area) */}
                  <div className="flex min-h-[150px] flex-1 flex-col justify-between gap-2.5 bg-white p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <small className="block text-[9px] text-[#889995]">
                          Tanggal jatuh tempo
                        </small>
                        <strong className="mt-0.5 block truncate text-[11px] font-bold text-[#284b52]">
                          {formatShortDate(due)}
                        </strong>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onManage(sub);
                        }}
                        style={{
                          backgroundColor: cardColor,
                          color: cardText,
                        }}
                        className="min-w-[76px] shrink-0 rounded-[9px] border border-[#dce8de]/40 px-3 py-2 text-[10px] font-black transition hover:brightness-95 active:scale-95"
                      >
                        Kelola
                      </button>
                    </div>

                    <div className="truncate text-[10px] font-medium text-[#80928e]">
                      {sub.cycle} · {sub.source || "Sumber dana belum ditentukan"}
                    </div>

                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={(e) => {
                        e.stopPropagation();
                        onMarkPaid(sub);
                      }}
                      className="min-h-[36px] w-full rounded-[9px] border border-[#d7e8d1] bg-[#eff8eb] text-[11px] font-black text-[#24713e] transition hover:border-[#b7d9aa] hover:bg-[#e3f4dc] active:scale-[0.985] disabled:opacity-60"
                    >
                      {isBusy ? "Memperbarui..." : "Sudah Bayar"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Catatan Manual sesuai WF 13 & MU 13 */}
        <p className="mt-4 px-1 text-[10px] leading-relaxed text-[#91a09c]">
          Catatan langganan dikelola secara manual. Pengingat membantu kamu
          memantau tagihan; U-LET tidak melakukan auto-debit atau membatalkan
          layanan secara otomatis.
        </p>
      </div>
    </section>
  );
}
