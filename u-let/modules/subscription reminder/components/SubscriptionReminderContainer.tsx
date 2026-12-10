"use client";

import React, { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { Calendar, Plus } from "lucide-react";
import { UletLoader } from "@/components/brand";
import { SubscriptionSidebar } from "./SubscriptionSidebar";
import { SubscriptionHeader } from "./SubscriptionHeader";
import { SubscriptionOverviewGrid } from "./SubscriptionOverviewGrid";
import { SubscriptionCardGrid } from "./SubscriptionCardGrid";
import { SubscriptionSummaryModal } from "./SubscriptionSummaryModal";
import { SubscriptionFormModal } from "./SubscriptionFormModal";
import { DeleteConfirmModal } from "./DeleteConfirmModal";
import { SubscriptionPayloadInput } from "../schemas/subscription.schema";
import {
  SubscriptionHeaderUser,
  SubscriptionItem,
} from "../types";
import {
  addDays,
  computeActiveNotifications,
  formatFullToday,
  formatShortDate,
  getTodayMidnight,
  parseLocalDate,
} from "../utils/subscription-helpers";

export function SubscriptionReminderContainer() {
  const [subscriptions, setSubscriptions] = useState<SubscriptionItem[]>([]);
  const [user, setUser] = useState<SubscriptionHeaderUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Calendar & Selection state (hindari new Date() sinkron saat prerender cacheComponents)
  const [calendarMonth, setCalendarMonth] = useState<Date>(
    () => new Date(2026, 11, 1)
  );
  const [selectedDateKey, setSelectedDateKey] = useState<string | null>(null);
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null);

  // Overlays & Modals
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<SubscriptionItem | null>(null);
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);

  // Action loading & Toast
  const [isSubmittingForm, setIsSubmittingForm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [busySubId, setBusySubId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [todayDate, setTodayDate] = useState<Date | null>(null);

  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const calendarSectionRef = useRef<HTMLDivElement>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMessage(null), 2600);
  }, []);

  const readSession = () => {
    let userId = "";
    let nama = "";
    let statusKyc = false;
    let avatar: string | null = null;
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("u_let_user");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.id) userId = parsed.id;
          if (parsed.nama) nama = parsed.nama;
          statusKyc = Boolean(parsed.status_kyc);
        }
        avatar = localStorage.getItem("u_let_avatar");
      } catch {}
    }
    return { userId, nama, statusKyc, avatar };
  };

  const fetchSubscriptions = useCallback(async () => {
    try {
      const session = readSession();
      const query = session.userId
        ? `?userId=${encodeURIComponent(session.userId)}`
        : "";
      const res = await fetch(`/api/subscriptions${query}`);
      const json = await res.json();
      if (json.success && json.data) {
        setSubscriptions(json.data.subscriptions || []);
        if (json.data.user) {
          setUser({
            ...json.data.user,
            urlFotoProfil: json.data.user.urlFotoProfil || session.avatar || null,
          });
        }
      }
    } catch (err) {
      console.error("Gagal memuat langganan:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchSubscriptions();
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchSubscriptions]);

  // Inisialisasi tanggal hari ini & refresh jika melewati tengah malam (client-side only)
  useEffect(() => {
    const initTimer = setTimeout(() => {
      const current = getTodayMidnight();
      setTodayDate(current);
      setCalendarMonth(new Date(current.getFullYear(), current.getMonth(), 1));
    }, 0);
    const interval = setInterval(() => {
      const current = getTodayMidnight();
      setTodayDate((prev) =>
        !prev || prev.getTime() !== current.getTime() ? current : prev
      );
    }, 60000);
    return () => {
      clearTimeout(initTimer);
      clearInterval(interval);
    };
  }, []);

  // Sorted active list
  const sortedSubscriptions = useMemo(() => {
    return subscriptions
      .filter((s) => s.active)
      .slice()
      .sort((a, b) => {
        const da = parseLocalDate(a.dueDate)?.getTime() || 0;
        const db = parseLocalDate(b.dueDate)?.getTime() || 0;
        return da - db || a.name.localeCompare(b.name);
      });
  }, [subscriptions]);

  // 30 days summary
  const within30Items = useMemo(() => {
    if (!todayDate) return [];
    const end = addDays(todayDate, 30);
    return sortedSubscriptions.filter((s) => {
      const d = parseLocalDate(s.dueDate);
      return d && d >= todayDate && d <= end;
    });
  }, [sortedSubscriptions, todayDate]);

  // Notifications (disesuaikan dengan reminder jatuh tempo untuk sidebar & bell terpusat)
  const notifications = useMemo(() => {
    if (!todayDate) return [];
    return computeActiveNotifications(sortedSubscriptions, todayDate);
  }, [sortedSubscriptions, todayDate]);

  const handleSaveSubscription = async (
    payload: SubscriptionPayloadInput,
    editingId?: string
  ) => {
    setIsSubmittingForm(true);
    try {
      const session = readSession();
      const userId = user?.id || session.userId || undefined;
      const query = userId ? `?userId=${encodeURIComponent(userId)}` : "";

      const url = editingId
        ? `/api/subscriptions/${encodeURIComponent(editingId)}${query}`
        : `/api/subscriptions${query}`;

      const res = await fetch(url, {
        method: editingId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, userId }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal menyimpan data langganan.");
      }

      const saved: SubscriptionItem = json.data;
      await fetchSubscriptions();

      const parsed = parseLocalDate(saved.dueDate);
      if (parsed) {
        setCalendarMonth(new Date(parsed.getFullYear(), parsed.getMonth(), 1));
      }
      setIsFormOpen(false);
      setEditingItem(null);
      showToast(
        editingId
          ? "Perubahan langganan disimpan"
          : "Langganan berhasil ditambahkan"
      );
    } finally {
      setIsSubmittingForm(false);
    }
  };

  const handleMarkPaid = async (sub: SubscriptionItem) => {
    setBusySubId(sub.id);
    try {
      const session = readSession();
      const userId = user?.id || session.userId || undefined;
      const query = userId ? `?userId=${encodeURIComponent(userId)}` : "";

      const res = await fetch(
        `/api/subscriptions/${encodeURIComponent(sub.id)}${query}`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "mark-paid", userId }),
        }
      );

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal memperbarui status pembayaran.");
      }

      const updated: SubscriptionItem = json.data;
      setSelectedDateKey(null);
      await fetchSubscriptions();

      if (!updated.active || sub.cycle === "Sekali bayar") {
        showToast("Langganan sekali bayar selesai");
      } else {
        const nextParsed = parseLocalDate(updated.dueDate);
        showToast(
          `Jatuh tempo berikutnya: ${
            nextParsed ? formatShortDate(nextParsed) : updated.dueDate
          }`
        );
      }
    } catch (err: unknown) {
      showToast(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui status langganan."
      );
    } finally {
      setBusySubId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDeleteId) return;
    setIsDeleting(true);
    try {
      const session = readSession();
      const userId = user?.id || session.userId || undefined;
      const query = userId ? `?userId=${encodeURIComponent(userId)}` : "";

      const res = await fetch(
        `/api/subscriptions/${encodeURIComponent(pendingDeleteId)}${query}`,
        { method: "DELETE" }
      );
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal menghapus langganan.");
      }

      setPendingDeleteId(null);
      setIsFormOpen(false);
      setEditingItem(null);
      setSelectedDateKey(null);
      await fetchSubscriptions();
      showToast("Langganan dihapus");
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Gagal menghapus langganan."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f2f7ef] text-[#022f3a]">
      {/* SIDEBAR U-LET (Desktop) */}
      <SubscriptionSidebar activeCount={notifications.length} />

      {/* MAIN WORKSPACE */}
      <div className="min-h-screen md:ml-[238px]">
        {/* HEADER */}
        <SubscriptionHeader
          user={user}
          onSelectNotification={(item) => {
            if (item.source === "SUBSCRIPTION" && item.dueDate) {
              const parsed = parseLocalDate(item.dueDate);
              if (parsed) {
                setCalendarMonth(
                  new Date(parsed.getFullYear(), parsed.getMonth(), 1)
                );
                setSelectedDateKey(item.dueDate);
                calendarSectionRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "center",
                });
                return true;
              }
            }
          }}
        />

        {/* CONTENT */}
        <main className="mx-auto max-w-[1450px] px-4 py-6 pb-28 sm:px-8">
          {/* Page Heading */}
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div className="min-w-0 flex-1">
              <span className="block text-[10px] font-extrabold tracking-[0.16em] text-[#009339] uppercase">
                RECURRING PAYMENT · FINANCIAL REMINDER
              </span>
              <h1 className="mt-1 font-heading text-2xl font-extrabold tracking-tight text-[#022f3a] sm:text-[30px]">
                Subscription Reminder
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[#71858a] sm:text-[13px]">
                Kelola langganan dan pantau tanggal tagihannya dalam satu kalender.
              </p>
            </div>

            <div className="inline-flex shrink-0 items-center gap-2 rounded-[11px] border border-[#dce8de] bg-white px-3 py-2 text-[11px] font-extrabold text-[#45656a] shadow-[0_5px_14px_rgba(2,47,58,0.04)]">
              <Calendar className="h-4 w-4 text-[#6b8487]" />
              <time suppressHydrationWarning>
                {todayDate ? formatFullToday(todayDate) : "Memuat tanggal..."}
              </time>
            </div>
          </div>

          {isLoading || !todayDate ? (
            <div className="rounded-3xl border border-[#e0eae0] bg-white p-12 flex items-center justify-center">
              <UletLoader size="lg" label="Memuat catatan langganan U-LET..." />
            </div>
          ) : (
            <>
              {/* SECTION 1: RINGKASAN & KALENDER */}
              <div ref={calendarSectionRef}>
                <SubscriptionOverviewGrid
                  subscriptions={sortedSubscriptions}
                  within30Items={within30Items}
                  calendarMonth={calendarMonth}
                  selectedDateKey={selectedDateKey}
                  todayDate={todayDate}
                  onScrollToList={() => {
                    document
                      .getElementById("subscriptionsSection")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }}
                  onOpenSummaryModal={() => {
                    setSelectedDateKey(null);
                    setIsSummaryOpen(true);
                  }}
                  onChangeMonth={(next) => setCalendarMonth(next)}
                  onSelectDateKey={(key) => setSelectedDateKey(key)}
                />
              </div>

              {/* SECTION 2: LANGGANANMU */}
              <SubscriptionCardGrid
                subscriptions={sortedSubscriptions}
                selectedCardId={selectedCardId}
                busySubId={busySubId}
                todayDate={todayDate}
                onSelectCard={(id) =>
                  setSelectedCardId((prev) => (prev === id ? null : id))
                }
                onManage={(sub) => {
                  setSelectedDateKey(null);
                  setEditingItem(sub);
                  setIsFormOpen(true);
                }}
                onMarkPaid={handleMarkPaid}
              />
            </>
          )}
        </main>
      </div>

      {/* FLOATING ACTION BUTTON: TAMBAH LANGGANAN */}
      <button
        type="button"
        onClick={() => {
          setSelectedDateKey(null);
          setEditingItem(null);
          setIsFormOpen(true);
        }}
        aria-label="Tambah langganan"
        title="Tambah langganan baru"
        className="fixed right-6 bottom-8 z-40 grid h-16 w-16 place-items-center rounded-full bg-gradient-to-br from-[#8be260] to-[#70cf4c] text-[#073d35] shadow-[0_12px_26px_rgba(0,147,57,0.26)] transition hover:-translate-y-1 hover:rotate-90 hover:shadow-[0_17px_32px_rgba(0,147,57,0.32)] active:scale-95 sm:right-10 sm:bottom-10"
      >
        <Plus className="h-7 w-7 stroke-[2.5]" />
      </button>

      {/* MODAL: TAGIHAN 30 HARI KE DEPAN */}
      <SubscriptionSummaryModal
        isOpen={isSummaryOpen}
        items={within30Items}
        onClose={() => setIsSummaryOpen(false)}
      />

      {/* MODAL: TAMBAH / KELOLA LANGGANAN */}
      <SubscriptionFormModal
        isOpen={isFormOpen}
        editingItem={editingItem}
        isSubmitting={isSubmittingForm}
        onClose={() => {
          if (!isSubmittingForm) {
            setIsFormOpen(false);
            setEditingItem(null);
          }
        }}
        onSubmit={handleSaveSubscription}
        onRequestDelete={(id) => setPendingDeleteId(id)}
      />

      {/* MODAL KONFIRMASI HAPUS REMINDER */}
      <DeleteConfirmModal
        isOpen={Boolean(pendingDeleteId)}
        isDeleting={isDeleting}
        onCancel={() => setPendingDeleteId(null)}
        onConfirm={handleConfirmDelete}
      />

      {/* FLOATING TOAST */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-7 left-1/2 z-[150] -translate-x-1/2 rounded-[11px] bg-[#063f3d] px-4 py-2.5 text-center text-xs font-extrabold text-white shadow-[0_10px_28px_rgba(2,47,58,0.22)]"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
}
