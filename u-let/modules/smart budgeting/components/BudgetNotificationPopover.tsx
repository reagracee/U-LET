"use client";

import React, { useRef, useEffect } from "react";
import { Bell, CheckCircle2, AlertTriangle, ArrowRight } from "lucide-react";
import { BudgetNotificationItem } from "../types";

interface BudgetNotificationPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  notifications: BudgetNotificationItem[];
  onSelectCategory: (categoryName: string) => void;
}

export function BudgetNotificationPopover({
  isOpen,
  onClose,
  notifications,
  onSelectCategory,
}: BudgetNotificationPopoverProps) {
  const popoverRef = useRef<HTMLDivElement>(null);

  // Click outside to close
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        popoverRef.current &&
        !popoverRef.current.contains(event.target as Node)
      ) {
        onClose();
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleNotificationClick = (catName: string) => {
    onSelectCategory(catName);
    onClose();
    // Smooth scroll to category row
    const el = document.getElementById(
      `cat-row-${catName.replace(/\s+/g, "-")}`
    );
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  return (
    <div
      ref={popoverRef}
      className="absolute right-4 top-14 z-40 w-80 sm:w-96 rounded-3xl border border-[#dce8e2] bg-white p-5 shadow-2xl shadow-[#022f3a]/20 animate-in fade-in zoom-in-95 duration-150"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[#edf2ec] pb-3">
        <div className="flex items-center gap-2">
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-[#edf8e9] text-[#009339]">
            <Bell className="h-4 w-4" />
          </div>
          <h3 className="font-heading text-sm font-bold text-[#022f3a]">
            Notifikasi Anggaran
          </h3>
        </div>

        {notifications.length > 0 && (
          <span className="rounded-full bg-[#edf8e9] px-2 py-0.5 text-[10px] font-extrabold text-[#009339]">
            {notifications.length} Peringatan
          </span>
        )}
      </div>

      {/* Notifications list */}
      <div className="mt-3 max-h-80 space-y-2.5 overflow-y-auto pr-1">
        {notifications.length === 0 ? (
          <div className="py-8 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-[#009339]" />
            <h4 className="mt-2 text-xs font-bold text-[#022f3a]">
              Belum ada notifikasi
            </h4>
            <p className="mt-1 text-[11px] text-[#71858a]">
              Seluruh pengeluaran masih berada dalam batas yang aman.
            </p>
          </div>
        ) : (
          notifications.map((item) => {
            const isOver = item.type === "MELEBIHI ANGGARAN";
            const isLimit = item.type === "MENCAPAI BATAS";

            return (
              <div
                key={item.id}
                onClick={() => handleNotificationClick(item.categoryName)}
                className={`group cursor-pointer rounded-2xl border p-3 transition ${
                  isOver
                    ? "border-[#fbd0ce] bg-[#fff8f7] hover:border-[#e75d58]"
                    : isLimit
                    ? "border-[#fce8c3] bg-[#fffaf0] hover:border-[#f59e0b]"
                    : "border-[#e0eae0] bg-[#fbfdfa] hover:border-[#8ccc79]"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[9px] font-extrabold tracking-wider ${
                      isOver
                        ? "bg-[#fff0ef] text-[#b5423d]"
                        : isLimit
                        ? "bg-[#fff2df] text-[#b57916]"
                        : "bg-[#edf8e9] text-[#1e783a]"
                    }`}
                  >
                    {item.type}
                  </span>
                  <span className="text-[10px] font-black text-[#022f3a]">
                    {item.percentage}%
                  </span>
                </div>

                <h4 className="mt-1.5 text-xs font-bold text-[#022f3a] group-hover:text-[#009339]">
                  {item.conditionText}
                </h4>
                <p className="mt-0.5 text-[11px] text-[#62777b]">
                  {item.summaryText}
                </p>

                <div className="mt-2 flex items-center justify-end gap-1 text-[10px] font-bold text-[#009339]">
                  <span>Lihat Kategori</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
