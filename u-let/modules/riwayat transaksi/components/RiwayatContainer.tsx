"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";
import { NotificationCenterBell } from "@/components/notifications/NotificationCenterBell";
import {
  getInitials,
  readClientSession,
  useClientSession,
} from "@/lib/client-session";
import { DashboardSidebar } from "@/modules/dashboard/components/DashboardSidebar";
import { RiwayatFilterState, UnifiedMutationItem } from "../types";
import {
  dateKeyInJakarta,
  formatRupiahPlain,
  getDatePartsInJakarta,
  triggerHistoryPdfDownload,
} from "../utils/riwayat-pdf";
import { RiwayatToolbarPopover } from "./RiwayatToolbarPopover";
import { RiwayatTransactionList } from "./RiwayatTransactionList";
import { RiwayatReceiptModal } from "./RiwayatReceiptModal";

const PAGE_SIZE = 15;

export const RiwayatContainer: React.FC = () => {
  const clientSession = useClientSession();

  const [userId, setUserId] = useState<string>("user-demo-id");
  const [userInfo, setUserInfo] = useState({
    id: "",
    fullName: "Demo User",
    email: "demo@ulet.id",
    statusKyc: true,
    unreadNotifications: 0,
  });

  const [transactions, setTransactions] = useState<UnifiedMutationItem[]>([]);
  const [availableYears, setAvailableYears] = useState<number[]>([2026]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const [activeFilters, setActiveFilters] = useState<RiwayatFilterState>({
    period: null,
    category: "",
  });
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedDebitTx, setSelectedDebitTx] =
    useState<UnifiedMutationItem | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const fetchHistory = useCallback(async (uid: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/riwayat-transaksi?userId=${encodeURIComponent(uid)}`
      );
      const json = await res.json();
      if (json.success && json.data) {
        setUserInfo(json.data.user);
        setTransactions(json.data.transactions || []);
        setAvailableYears(json.data.availableYears || [2026]);
      }
    } catch (err) {
      console.error("Gagal memuat Riwayat Transaksi:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const session = readClientSession();
      const uid = session.userId || "user-demo-id";
      setUserId(uid);
      void fetchHistory(uid);
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchHistory]);

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((item) => {
        const p = getDatePartsInJakarta(item.date);
        if (!p) return false;
        const period = activeFilters.period;
        if (period) {
          if (
            period.type === "date" &&
            dateKeyInJakarta(item.date) !== period.value
          ) {
            return false;
          }
          if (
            period.type === "month" &&
            (p.month !== period.month || p.year !== period.year)
          ) {
            return false;
          }
          if (period.type === "year" && p.year !== period.value) {
            return false;
          }
          if (period.type === "range") {
            const key = dateKeyInJakarta(item.date);
            if (key < period.from || key > period.to) return false;
          }
        }
        if (
          activeFilters.category &&
          item.category !== activeFilters.category
        ) {
          return false;
        }
        return true;
      })
      .sort(
        (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
      );
  }, [transactions, activeFilters]);

  const totals = useMemo(() => {
    let debit = 0;
    let credit = 0;
    for (const item of filteredTransactions) {
      debit += Number(item.debit) || 0;
      credit += Number(item.credit) || 0;
    }
    return { debit, credit };
  }, [filteredTransactions]);

  const displayName =
    clientSession?.nama || userInfo.fullName || "User U-LET";
  const avatarUrl = clientSession?.urlFotoProfil || null;
  const isVerified = clientSession
    ? Boolean(clientSession.statusKyc)
    : userInfo.statusKyc;
  const resolvedUserId = userInfo.id || clientSession?.userId || userId;
  const initials = useMemo(() => getInitials(displayName), [displayName]);

  const logMutationExport = async (
    exportKind: "MUTATION_REPORT" | "SINGLE_RECEIPT",
    format: "PDF" | "PNG",
    count: number
  ) => {
    try {
      const period = activeFilters.period;
      const filterType =
        exportKind === "SINGLE_RECEIPT"
          ? "SINGLE_TX"
          : !period
          ? "ALL"
          : period.type === "date"
          ? "DATE"
          : period.type === "month"
          ? "MONTH"
          : period.type === "year"
          ? "YEAR"
          : "CUSTOM_RANGE";

      await fetch("/api/riwayat-transaksi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "log-export",
          userId: userInfo.id || userId,
          exportKind,
          format,
          filterType,
          categoryFilter: activeFilters.category || null,
          startDate:
            period?.type === "date"
              ? period.value
              : period?.type === "range"
              ? period.from
              : null,
          endDate:
            period?.type === "date"
              ? period.value
              : period?.type === "range"
              ? period.to
              : null,
          exportedCount: count,
        }),
      });
    } catch {
      // Non-blocking audit log
    }
  };

  const handleDownloadPdf = () => {
    const filename = triggerHistoryPdfDownload(
      filteredTransactions,
      activeFilters
    );
    void logMutationExport(
      "MUTATION_REPORT",
      "PDF",
      filteredTransactions.length
    );
    showToast(`Laporan mutasi ${filename} berhasil diunduh.`);
  };

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#022f3a] flex">
      {/* Sidebar Workspace (Stay/Non-Scroll) */}
      <DashboardSidebar activeView="transactions" />

      {/* Main Column */}
      <div className="md:ml-[238px] flex-1 min-w-0 flex flex-col">
        {/* Stay-at-top Header */}
        <header className="sticky top-0 z-30 h-20 w-full bg-[#f8fbf6]/90 backdrop-blur-md border-b border-[#022f3a]/10 px-6 sm:px-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/dashboard"
              className="border border-[#d8e5da] bg-white hover:border-[#93cb83] hover:bg-[#f7fcf3] rounded-xl text-[#41636a] hover:text-[#022f3a] py-2 px-3 text-xs font-bold inline-flex items-center gap-2 transition-all shadow-xs"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#009339]" />
              <span>Dashboard</span>
            </Link>

            <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-[#6a8185] truncate">
              <b className="font-bold text-[#022f3a]">Riwayat Transaksi</b>
            </span>
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <NotificationCenterBell
              userId={resolvedUserId}
              buttonClassName="relative w-10 h-10 rounded-xl bg-white border border-[#dce8de] text-[#42616a] hover:border-[#80c98d] hover:text-[#022f3a] grid place-items-center transition-all shadow-xs cursor-pointer"
            />

            <Link
              href="/profil"
              title="Buka Profil Saya & Pengaturan Akun"
              className="border border-[#dce8dc] bg-white/90 hover:bg-white hover:border-[#80c98d] rounded-2xl p-1.5 pr-3 sm:pr-4 flex items-center gap-2.5 text-left transition-all shadow-xs"
            >
              <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#67c18d] to-[#c4eea9] text-[#1d583e] font-black text-xs grid place-items-center shrink-0 overflow-hidden shadow-xs">
                {avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  initials
                )}
              </span>
              <span className="hidden sm:block min-w-0 text-left">
                <b className="block text-xs font-bold text-[#022f3a] truncate max-w-[150px]">
                  {displayName}
                </b>
                <small className="block text-[10px] text-[#819294] mt-0.5">
                  {isVerified ? (
                    <span className="text-[#009339] font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#009339]" />
                      Akun terverifikasi
                    </span>
                  ) : (
                    <span className="text-[#c08608] font-bold flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#f5c85b]" />
                      Akun belum terverifikasi
                    </span>
                  )}
                </small>
              </span>
            </Link>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 px-4 sm:px-7 py-6 max-w-[1220px] w-full mx-auto">
          {/* Page Heading + Ringkasan Pengeluaran & Pemasukan */}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4 mb-5">
            <div>
              <span className="block text-[11px] font-extrabold tracking-[0.12em] text-[#009339] uppercase mb-1">
                ACTIVITY &amp; AUDIT LOG
              </span>
              <h1 className="font-heading text-[26px] sm:text-[30px] font-extrabold text-[#022f3a] leading-tight">
                Riwayat Transaksi
              </h1>
              <p className="text-[13.5px] text-[#5c7579] mt-1">
                Pantau mutasi dana yang tercatat pada Saldo U-LET.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 shrink-0">
              <div className="rounded-[16px] border border-[#dce8de] bg-white px-4 py-2.5 shadow-[0_4px_12px_rgba(2,47,58,0.03)]">
                <small className="block text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#6d8387]">
                  Total Pengeluaran
                </small>
                <strong className="font-heading text-[16px] sm:text-[18px] font-extrabold text-[#b63c33]">
                  −{formatRupiahPlain(totals.debit)}
                </strong>
              </div>
              <div className="rounded-[16px] border border-[#dce8de] bg-white px-4 py-2.5 shadow-[0_4px_12px_rgba(2,47,58,0.03)]">
                <small className="block text-[10.5px] font-bold uppercase tracking-[0.06em] text-[#6d8387]">
                  Total Pemasukan
                </small>
                <strong className="font-heading text-[16px] sm:text-[18px] font-extrabold text-[#009339]">
                  +{formatRupiahPlain(totals.credit)}
                </strong>
              </div>
            </div>
          </div>

          {/* Section 1: Toolbar Filter Popover & Download .pdf */}
          <RiwayatToolbarPopover
            activeFilters={activeFilters}
            availableYears={availableYears}
            onApplyFilters={(next) => {
              setActiveFilters(next);
              setCurrentPage(1);
            }}
            onResetFilters={() => {
              setActiveFilters({ period: null, category: "" });
              setCurrentPage(1);
            }}
            onDownloadPdf={handleDownloadPdf}
          />

          {/* Section 2: Daftar Riwayat Transaksi */}
          {isLoading ? (
            <div className="rounded-[20px] border border-[#dce8de] bg-white py-20 flex flex-col items-center justify-center text-[#5c7579]">
              <Loader2 className="w-8 h-8 animate-spin text-[#009339] mb-3" />
              <p className="text-[14px] font-medium">
                Memuat catatan mutasi gabungan...
              </p>
            </div>
          ) : (
            <RiwayatTransactionList
              items={filteredTransactions}
              currentPage={currentPage}
              pageSize={PAGE_SIZE}
              onPageChange={setCurrentPage}
              onSelectDebitTransaction={setSelectedDebitTx}
            />
          )}

          {/* Section 3: Footer Riwayat Transaksi */}
          <footer className="mt-6 pt-4 border-t border-[#e2ece4] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-[12px] text-[#647d81]">
            <span className="inline-flex items-center gap-2">
              <i className="h-2 w-2 rounded-full bg-[#009339]" />
              <strong className="text-[#022f3a] font-bold">
                Mutasi Saldo U-LET
              </strong>
            </span>
            <span>Data ilustratif untuk kebutuhan prototype U-LET.</span>
          </footer>
        </main>
      </div>

      {/* Resi Digital Debit Modal */}
      <RiwayatReceiptModal
        transaction={selectedDebitTx}
        onClose={() => setSelectedDebitTx(null)}
        onDownloaded={() => {
          void logMutationExport("SINGLE_RECEIPT", "PNG", 1);
          showToast("Resi transaksi digital berhasil diunduh.");
        }}
      />

      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#022f3a] text-white text-[13px] font-medium px-5 py-2.5 shadow-xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
