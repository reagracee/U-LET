"use client";

import React from "react";
import { ArrowRight, Plus, ReceiptText } from "lucide-react";
import { SplitBillItem } from "../types";
import {
  allExternalMembersPaid,
  formatDateLabel,
  formatRupiah,
  getBillProgress,
  getBillStatusBadge,
  getCurrentMember,
  getReceivedTotal,
  isCreatorOfBill,
} from "../utils/formatters";

interface SplitBillManageAndHistoryProps {
  mode: "manage" | "history";
  activeTab: "created" | "received";
  bills: SplitBillItem[];
  currentUserId: string;
  onChangeTab: (tab: "created" | "received") => void;
  onOpenDetail: (billId: string) => void;
  onAskCancel: (billId: string) => void;
  onStartPayment: (billId: string) => void;
  onStartCreate: () => void;
}

export const SplitBillManageAndHistory: React.FC<
  SplitBillManageAndHistoryProps
> = ({
  mode,
  activeTab,
  bills,
  currentUserId,
  onChangeTab,
  onOpenDetail,
  onAskCancel,
  onStartPayment,
  onStartCreate,
}) => {
  const isHistory = mode === "history";

  const createdBills = bills.filter((bill) => {
    const creator = isCreatorOfBill(bill, currentUserId);
    if (!isHistory) {
      return creator && bill.status === "ACTIVE" && !allExternalMembersPaid(bill);
    }
    return (
      creator &&
      (bill.status === "SETTLED" ||
        bill.status === "CANCELLED" ||
        allExternalMembersPaid(bill))
    );
  });

  const receivedBills = bills.filter((bill) => {
    const creator = isCreatorOfBill(bill, currentUserId);
    const own = getCurrentMember(bill, currentUserId);
    if (!isHistory) {
      return (
        !creator &&
        bill.status === "ACTIVE" &&
        !!own &&
        !own.paid &&
        !own.refunded
      );
    }
    return (
      !creator &&
      !!own &&
      (own.paid || own.refunded || bill.status === "CANCELLED")
    );
  });

  const filteredBills = activeTab === "created" ? createdBills : receivedBills;

  const headingTitle = isHistory ? "Riwayat Split Bill" : "Kelola Split Bill";
  const countLabel = isHistory
    ? `${filteredBills.length} riwayat`
    : `${filteredBills.length} aktif`;

  const emptyTitle = isHistory
    ? "Belum ada riwayat Split Bill"
    : activeTab === "created"
    ? "Belum ada Split Bill dibuat"
    : "Belum ada Split Bill diterima";

  const emptyDesc = isHistory
    ? "Riwayat akan muncul setelah pembayaran selesai atau tagihan dibatalkan."
    : activeTab === "created"
    ? "Split Bill yang kamu buat akan muncul di sini."
    : "Tagihan dari pengguna U-LET lain akan muncul di sini.";

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Heading & Counter Badge */}
      <div className="flex items-center justify-between gap-3">
        <h1 className="font-heading font-extrabold text-xl text-[#022f3a]">
          {headingTitle}
        </h1>
        <span className="px-3 py-1 rounded-full bg-[#eef7eb] border border-[#d6eccf] text-xs font-bold text-[#197240]">
          {countLabel}
        </span>
      </div>

      {/* Sticky Tabs */}
      <div className="sticky top-0 z-10 bg-white pt-1 pb-2">
        <div
          role="tablist"
          aria-label="Jenis Split Bill"
          className="grid grid-cols-2 p-1 rounded-2xl bg-[#f1f6f2] border border-[#e0ebe3] gap-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "created"}
            onClick={() => onChangeTab("created")}
            className={`py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === "created"
                ? "bg-[#009339] text-white shadow-xs"
                : "text-[#4c696d] hover:text-[#022f3a]"
            }`}
          >
            <span>Split Bill Dibuat ({createdBills.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "received"}
            onClick={() => onChangeTab("received")}
            className={`py-2.5 px-3 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              activeTab === "received"
                ? "bg-[#009339] text-white shadow-xs"
                : "text-[#4c696d] hover:text-[#022f3a]"
            }`}
          >
            <span>Split Bill Diterima ({receivedBills.length})</span>
          </button>
        </div>
      </div>

      {/* Bill List or Empty State */}
      {filteredBills.length === 0 ? (
        <section className="flex flex-col items-center justify-center text-center py-12 px-5 rounded-2xl border border-dashed border-[#dce8df] bg-[#fafcfa]">
          <div className="w-16 h-16 rounded-2xl bg-[#eef8e9] text-[#28814a] flex items-center justify-center mb-3">
            <ReceiptText className="w-8 h-8" />
          </div>
          <h3 className="font-heading font-extrabold text-base text-[#022f3a]">
            {emptyTitle}
          </h3>
          <p className="text-xs text-[#6f8387] mt-1 max-w-xs leading-relaxed">
            {emptyDesc}
          </p>
          {!isHistory && activeTab === "created" && (
            <button
              type="button"
              onClick={onStartCreate}
              className="mt-4 inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-[#022f3a] font-extrabold text-xs transition-colors cursor-pointer"
            >
              <span>Buat Split Bill</span>
              <Plus className="w-4 h-4" />
            </button>
          )}
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-3 pb-14">
          {filteredBills.map((bill) => {
            const creator = isCreatorOfBill(bill, currentUserId);
            const own = getCurrentMember(bill, currentUserId);
            const due = own?.share || 0;
            const progress = getBillProgress(bill);
            const badge = getBillStatusBadge(bill, activeTab, currentUserId);
            const pillText = isHistory
              ? badge.label
              : `${progress.paid} dari ${progress.total} anggota membayar`;

            const pillColor =
              badge.tone === "cancelled"
                ? "bg-[#fff2f1] text-[#b84742] border-[#f8d7d5]"
                : badge.tone === "settled"
                ? "bg-[#eaf7e7] text-[#1f7d43] border-[#cde7c6]"
                : "bg-[#eef6f8] text-[#286d78] border-[#d3e6ea]";

            return (
              <article
                key={bill.id}
                className="p-4 rounded-2xl border border-[#e0ebe3] bg-white shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <h3 className="font-heading font-extrabold text-[15px] text-[#022f3a] truncate">
                      {bill.title}
                    </h3>
                    <p className="text-xs text-[#61787d] mt-0.5">
                      {creator ? "Dibuat oleh Kamu" : `Dibuat oleh ${bill.creator.name}`}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <span className="text-[11px] text-[#839691] font-medium">
                        {formatDateLabel(bill.createdAt)}
                      </span>
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[11px] font-bold ${pillColor}`}
                      >
                        {pillText}
                      </span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <small className="block text-[10px] text-[#82938c] font-semibold">
                      Bagian kamu
                    </small>
                    <strong className="block font-heading font-extrabold text-sm text-[#164e36] mt-0.5">
                      {formatRupiah(due)}
                    </strong>
                  </div>
                </div>

                {/* Progress Bar (Kelola) or Status Note (Riwayat) */}
                {!isHistory ? (
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#5a746d]">
                      <span>
                        {progress.paid}/{progress.total} pembayaran
                      </span>
                      <span>{progress.pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-[#e9f0ea] overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#8bda67] to-[#15934b] transition-all duration-300"
                        style={{ width: `${progress.pct}%` }}
                      />
                    </div>
                  </div>
                ) : (
                  <>
                    {activeTab === "created" && bill.status === "SETTLED" && (
                      <div className="text-xs font-bold text-[#1f7d43] bg-[#f3fbf0] border border-[#d6ecd0] rounded-xl px-3 py-2">
                        Dana diterima {formatRupiah(getReceivedTotal(bill))}
                      </div>
                    )}
                    {activeTab === "received" && own?.refunded && (
                      <div className="text-xs font-bold text-[#b84742] bg-[#fff5f4] border border-[#f5d7d5] rounded-xl px-3 py-2">
                        Dana telah dikembalikan
                      </div>
                    )}
                  </>
                )}

                {/* Card Actions */}
                {isHistory ? (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(bill.id)}
                      className="w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl border border-[#d7e5da] bg-[#f8fbf8] hover:bg-[#eef6ee] text-xs font-extrabold text-[#022f3a] transition-colors cursor-pointer"
                    >
                      <span>Detail</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : activeTab === "created" ? (
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(bill.id)}
                      className="py-2.5 px-3 rounded-xl border border-[#d7e5da] bg-white hover:bg-[#f6faf6] text-xs font-extrabold text-[#022f3a] transition-colors cursor-pointer"
                    >
                      Detail
                    </button>
                    <button
                      type="button"
                      onClick={() => onAskCancel(bill.id)}
                      className="py-2.5 px-3 rounded-xl border border-[#f4d4d2] bg-[#fff5f4] hover:bg-[#ffe9e7] text-xs font-extrabold text-[#b84742] transition-colors cursor-pointer"
                    >
                      Batalkan
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => onOpenDetail(bill.id)}
                      className="py-2.5 px-3 rounded-xl border border-[#d7e5da] bg-white hover:bg-[#f6faf6] text-xs font-extrabold text-[#022f3a] transition-colors cursor-pointer"
                    >
                      Detail
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartPayment(bill.id)}
                      className="py-2.5 px-3 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-xs font-extrabold text-[#022f3a] transition-colors cursor-pointer"
                    >
                      Bayar
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
