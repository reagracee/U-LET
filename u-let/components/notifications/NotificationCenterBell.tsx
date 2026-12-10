"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell } from "lucide-react";
import { UletLoader } from "@/components/brand";
import { readClientSession } from "@/lib/client-session";
import type { UnifiedNotificationItem } from "@/lib/notifications.service";

export type { UnifiedNotificationItem };

interface NotificationCenterBellProps {
  userId?: string;
  badgeCountOverride?: number;
  onSelectNotification?: (item: UnifiedNotificationItem) => boolean | void;
  buttonClassName?: string;
}

export const NotificationCenterBell: React.FC<NotificationCenterBellProps> = ({
  userId,
  badgeCountOverride,
  onSelectNotification,
  buttonClassName,
}) => {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [notifications, setNotifications] = useState<UnifiedNotificationItem[]>(
    []
  );
  const [isLoading, setIsLoading] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const loadNotifications = useCallback(async () => {
    setIsLoading(true);
    try {
      const session = readClientSession();
      const targetUserId = userId || session.userId;
      const query = targetUserId
        ? `?userId=${encodeURIComponent(targetUserId)}`
        : "";
      const res = await fetch(`/api/notifications${query}`);
      const json = await res.json();
      if (json.success && json.data) {
        setNotifications(json.data.notifications || []);
      }
    } catch (err) {
      console.warn("Gagal memuat notifikasi terpusat:", err);
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    loadNotifications();
  }, [loadNotifications]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsOpen(false);
    };
    const handleOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        panelRef.current &&
        !panelRef.current.contains(target) &&
        buttonRef.current &&
        !buttonRef.current.contains(target)
      ) {
        setIsOpen(false);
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
  }, [isOpen]);

  const handleToggle = () => {
    const next = !isOpen;
    setIsOpen(next);
    if (next) {
      loadNotifications();
    }
  };

  const handleClickItem = (item: UnifiedNotificationItem) => {
    setIsOpen(false);
    if (onSelectNotification) {
      const handled = onSelectNotification(item);
      if (handled === true) return;
    }
    router.push(item.href);
  };

  const displayCount =
    badgeCountOverride !== undefined
      ? Math.max(badgeCountOverride, notifications.length)
      : notifications.length;

  const chipStyle = (kind: UnifiedNotificationItem["kind"]) => {
    if (kind === "overdue") return "bg-[#fff0ee] text-[#b34c45]";
    if (kind === "today") return "bg-[#e9f5fb] text-[#286b85]";
    if (kind === "info") return "bg-[#eaf7e7] text-[#1f7d43]";
    return "bg-[#fff5df] text-[#946a12]";
  };

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-label="Buka notifikasi"
        className={
          buttonClassName ||
          `relative grid h-9 w-9 place-items-center rounded-xl border bg-white text-[#42616a] shadow-xs transition hover:border-[#80c98d] hover:bg-[#f6faf4] active:scale-95 cursor-pointer ${
            isOpen
              ? "border-[#009339] ring-2 ring-[#7ed957]/30"
              : "border-[#dce8de]"
          }`
        }
      >
        <Bell className="h-4 w-4" />
        {displayCount > 0 && (
          <span className="absolute top-2 right-2 h-2 w-2 rounded-full border border-white bg-[#e75d58]" />
        )}
      </button>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-[#022f3a]/5"
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
          />
          <section
            ref={panelRef}
            aria-label="Notifikasi"
            className="fixed top-[84px] right-4 z-50 flex max-h-[min(74vh,540px)] w-[min(370px,calc(100vw-24px))] flex-col overflow-hidden rounded-[17px] border border-[#dce8de] bg-white shadow-[0_22px_60px_rgba(2,47,58,0.2)] sm:right-8 animate-fadeIn"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#edf2ed] px-5 py-4">
              <h3 className="font-heading text-base font-extrabold text-[#022f3a]">
                Notifikasi
              </h3>
              {notifications.length > 0 && (
                <span className="grid h-6 min-w-6 place-items-center rounded-full bg-[#e9f6e3] px-2 text-[11px] font-black text-[#26723e]">
                  {notifications.length}
                </span>
              )}
            </div>

            <div className="flex-1 space-y-2 overflow-y-auto p-2.5">
              {isLoading && notifications.length === 0 ? (
                <div className="py-6 flex items-center justify-center">
                  <UletLoader size="sm" label="Memuat notifikasi..." />
                </div>
              ) : notifications.length === 0 ? (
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
                    onClick={() => handleClickItem(n)}
                    className="block w-full rounded-[13px] border border-[#e6eee5] bg-[#fbfdf9] p-3 text-left text-[#022f3a] transition hover:-translate-y-0.5 hover:border-[#b8d9aa] hover:bg-[#f5fbf1] cursor-pointer"
                  >
                    <span
                      className={`inline-flex items-center rounded-full px-2 py-0.5 text-[9px] font-black tracking-wider ${chipStyle(
                        n.kind
                      )}`}
                    >
                      {n.chip}
                    </span>
                    <strong className="mt-1.5 block text-xs font-bold leading-snug">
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
        </>
      )}
    </div>
  );
};
