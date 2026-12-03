"use client";

import React, { useEffect } from "react";
import { X } from "lucide-react";
import { SubscriptionItem } from "../types";
import {
  formatRupiah,
  formatShortDate,
  parseLocalDate,
} from "../utils/subscription-helpers";

interface SubscriptionSummaryModalProps {
  isOpen: boolean;
  items: SubscriptionItem[];
  onClose: () => void;
}

export function SubscriptionSummaryModal({
  isOpen,
  items,
  onClose,
}: SubscriptionSummaryModalProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const total = items.reduce((sum, s) => sum + s.amount, 0);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#021e24]/40 p-3 backdrop-blur-xs sm:items-center sm:p-4"
    >
      <section
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="summarySheetTitle"
        className="flex max-h-[85vh] w-full max-w-[450px] flex-col overflow-hidden rounded-[20px] border border-[#e0eae0] bg-white shadow-[0_24px_65px_rgba(2,47,58,0.22)]"
      >
        <div
          className="flex items-start justify-between gap-3 border-b border-[#e0eae0] px-5 py-4"
          style={{
            background: "linear-gradient(135deg, #f0f8ec, #e5f2e6)",
          }}
        >
          <div>
            <h3
              id="summarySheetTitle"
              className="font-heading text-lg font-extrabold text-[#022f3a]"
            >
              Tagihan 30 hari ke depan
            </h3>
            <p className="mt-1 text-[11px] text-[#718781]">
              {items.length} langganan dengan tanggal jatuh tempo sampai 30 hari ke depan.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[#e1eae0] bg-white text-[#6b8081] hover:bg-[#f2f7f1]"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-2">
          {items.length === 0 ? (
            <div className="py-10 text-center text-xs font-medium text-[#82938f]">
              Belum ada tagihan dalam 30 hari ke depan.
            </div>
          ) : (
            <div className="divide-y divide-[#edf2ed]">
              {items.map((s) => {
                const due = parseLocalDate(s.dueDate);
                return (
                  <div
                    key={s.id}
                    className="flex items-center justify-between gap-3 py-3"
                  >
                    <div className="min-w-0">
                      <strong className="block truncate text-xs font-extrabold text-[#284b52]">
                        {s.name}
                      </strong>
                      <small className="mt-0.5 block text-[10px] text-[#82938e]">
                        {due ? formatShortDate(due) : s.dueDate} · {s.cycle}
                      </small>
                    </div>
                    <b className="shrink-0 text-xs font-black text-[#0a6d3c]">
                      {formatRupiah(s.amount)}
                    </b>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-[#dce8de] bg-[#f8fbf6] px-5 py-4 text-xs font-extrabold text-[#536d66]">
          <span>Total tagihan</span>
          <strong className="font-heading text-base font-extrabold text-[#006f39]">
            {formatRupiah(total)}
          </strong>
        </div>
      </section>
    </div>
  );
}
