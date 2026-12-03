"use client";

import React, { useEffect, useRef } from "react";
import { Bell } from "lucide-react";
import { SubscriptionNotificationItem } from "../types";

interface SubscriptionNotificationPopoverProps {
  isOpen: boolean;
  notifications: SubscriptionNotificationItem[];
  onClose: () => void;
  onSelectNotification: (item: SubscriptionNotificationItem) => void;
}

export function SubscriptionNotificationPopover({
  isOpen,
  notifications,
  onClose,
  onSelectNotification,
}: SubscriptionNotificationPopoverProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    const handleOutside = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        const target = e.target as HTMLElement | null;
        if (target?.closest('[aria-label="Buka notifikasi"]')) return;
        onClose();
      }
    };

    if (isOpen) {
      window.addEventListener("keydown", handleKey);
      document.addEventListener("mousedown", handleOutside);
    }
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.removeEventListener("mousedown", handleOutside);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-40 bg-[#022f3a]/5">
      <section
        ref={panelRef}
        aria-label="Notifikasi"
        className="fixed top-[88px] right-4 z-50 flex max-h-[min(72vh,520px)] w-[min(370px,calc(100vw-24px))] flex-col overflow-hidden rounded-[17px] border border-[#dce8de] bg-white shadow-[0_22px_60px_rgba(2,47,58,0.2)] sm:right-8"
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#edf2ed] px-5 py-4">
          <h3 className="font-heading text-base font-extrabold text-[#022f3a]">
            Notifikasi
          </h3>
          <span className="grid h-6 min-w-6 place-items-center rounded-full bg-[#e9f6e3] px-2 text-[11px] font-black text-[#26723e]">
            {notifications.length}
          </span>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-2.5">
          {notifications.length === 0 ? (
            <div className="py-8 text-center">
              <div className="mx-auto mb-2.5 grid h-10 w-10 place-items-center rounded-2xl bg-[#eff7eb] text-[#57945c]">
                <Bell className="h-5 w-5" />
              </div>
              <p className="text-xs font-bold text-[#819398]">
                Belum ada notifikasi
              </p>
            </div>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onSelectNotification(n)}
                className="block w-full rounded-[13px] border border-[#e6eee5] bg-[#fbfdf9] p-3 text-left text-[#022f3a] transition hover:-translate-y-0.5 hover:border-[#b8d9aa] hover:bg-[#f5fbf1]"
              >
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-black tracking-wider ${
                    n.kind === "overdue"
                      ? "bg-[#fff0ee] text-[#b34c45]"
                      : n.kind === "today"
                      ? "bg-[#e9f5fb] text-[#286b85]"
                      : "bg-[#fff5df] text-[#946a12]"
                  }`}
                >
                  {n.chip}
                </span>
                <strong className="mt-1.5 block text-xs font-bold">
                  {n.heading}
                </strong>
                <p className="mt-0.5 text-[10px] leading-relaxed text-[#70858a]">
                  {n.copy}
                </p>
              </button>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
