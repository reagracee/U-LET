"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import DashboardSidebar from "./DashboardSidebar";
import DashboardHeader from "./DashboardHeader";
import HeroLiquidityCard from "./HeroLiquidityCard";
import KycReminderStrip from "./KycReminderStrip";
import ServicesGrid from "./ServicesGrid";
import RecentTransactionsWidget from "./RecentTransactionsWidget";
import SubscriptionCalendarWidget from "./SubscriptionCalendarWidget";
import NewsInsightSection from "./NewsInsightSection";
import QrisFab from "./QrisFab";
import DashboardModals from "./DashboardModals";
import { DashboardData, DashboardModalType } from "../types";
import { TransferContainer } from "@/modules/transfer/components/TransferContainer";
import { TopupContainer } from "@/modules/top up/components/TopupContainer";
import { QrisRecommendationModal } from "@/modules/ai recommendation/components/QrisRecommendationModal";
import { SplitBillContainer } from "@/modules/split bill/components/SplitBillContainer";
import { PulsaContainer } from "@/modules/top up pulsa/components/PulsaContainer";
import { DataPackageContainer } from "@/modules/top up paket data/components/DataPackageContainer";
import { GameContainer } from "@/modules/top up game/components/GameContainer";
import { PlnContainer } from "@/modules/top up PLN/components/PlnContainer";
import { PdamContainer } from "@/modules/top up PDAM/components/PdamContainer";
import { DonasiPohonContainer } from "@/modules/donasi pohon/components/DonasiPohonContainer";
import { WithdrawContainer } from "@/modules/withdraw/components/WithdrawContainer";

export const DashboardContainer: React.FC = () => {
  const router = useRouter();
  const [data, setData] = useState<DashboardData | null>(null);
  const [activeView, setActiveView] = useState<string>("dashboard");
  const [activeModal, setActiveModal] = useState<DashboardModalType>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSyncing, setIsSyncing] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Ambil tanggal hari ini dalam bahasa Indonesia (WF 5: Keterangan Hari sejajar Welcome Greeting)
  const [formattedDate, setFormattedDate] = useState<string>("Senin, 16 November 2026");

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Muat data dashboard dari API
  const fetchDashboardData = async () => {
    try {
      let savedUser = null;
      if (typeof window !== "undefined") {
        const raw = localStorage.getItem("u_let_user");
        if (raw) savedUser = JSON.parse(raw);
      }

      const query = savedUser?.id ? `?userId=${savedUser.id}` : "";
      const res = await fetch(`/api/dashboard${query}`);
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          setData(json.data);

          // Sinkronkan kembali session user di localStorage dengan data termutakhir
          if (typeof window !== "undefined") {
            const current = localStorage.getItem("u_let_user");
            const parsed = current ? JSON.parse(current) : {};
            localStorage.setItem(
              "u_let_user",
              JSON.stringify({
                ...parsed,
                id: json.data.user.id,
                nama: json.data.user.nama,
                email: json.data.user.email,
                nomor_hp: json.data.user.nomorHp,
                status_kyc: json.data.user.statusKyc,
                limit_transaksi: json.data.user.limitTransaksi,
                urlFotoProfil: json.data.user.urlFotoProfil ?? parsed.urlFotoProfil,
              })
            );
            if (json.data.user.urlFotoProfil) {
              localStorage.setItem("u_let_avatar", json.data.user.urlFotoProfil);
            }
          }
        }
      }
    } catch (err) {
      console.error("Gagal mengambil data dashboard:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      const today = new Date();
      const options: Intl.DateTimeFormatOptions = {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      };
      setFormattedDate(today.toLocaleDateString("id-ID", options));
      void fetchDashboardData();
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Toggle Mode Sensor Mata Saldo (AC-03)
  const handleTogglePrivacy = async () => {
    if (!data) return;
    const nextVal = !data.settings.modePrivasiSaldo;

    // Update optimis
    setData({
      ...data,
      settings: {
        ...data.settings,
        modePrivasiSaldo: nextVal,
      },
    });

    try {
      await fetch("/api/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle-privacy",
          userId: data.user.id,
          enabled: nextVal,
        }),
      });
      showToast(nextVal ? "Saldo telah disembunyikan" : "Saldo ditampilkan");
    } catch (err) {
      console.warn("Gagal mengubah preferensi privasi:", err);
    }
  };

  // Toggle Status e-KYC (Simulasi MU 1 vs MU 2)
  const handleToggleKyc = async () => {
    if (!data) return;
    try {
      const res = await fetch("/api/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle-kyc",
          userId: data.user.id,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setData({
          ...data,
          user: {
            ...data.user,
            statusKyc: json.statusKyc,
            limitTransaksi: json.limitTransaksi,
          },
        });
        showToast(
          json.statusKyc
            ? "Status Akun: Terverifikasi (MU 2 - Limit Rp20.000.000)"
            : "Status Akun: Belum Terverifikasi (MU 1 - Limit Rp2.000.000)"
        );
      }
    } catch (err) {
      console.error("Gagal mengubah status KYC:", err);
    }
  };

  // Eksekusi Transaksi Cepat
  const handleExecuteTransaction = async (txData: {
    jenisTransaksi: "KIRIM" | "TOP_UP" | "QRIS" | "PPOB";
    metodeAtauTujuan: string;
    nominal: number;
    arahArusDana: "IN" | "OUT";
    pin?: string;
  }) => {
    if (!data) return;
    setIsSyncing(true);

    try {
      const res = await fetch("/api/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "quick-transaction",
          userId: data.user.id,
          ...txData,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal memproses transaksi.");
      }

      showToast(json.message || "Transaksi berhasil diproses!");
      await fetchDashboardData();
    } finally {
      setIsSyncing(false);
    }
  };

  // Hubungkan E-Wallet Baru ke Vault (AC-07)
  const handleConnectEwallet = async (wData: {
    namaProvider: string;
    nomorAkunEwallet: string;
    saldoAwal: number;
  }) => {
    if (!data) return;
    setIsSyncing(true);

    try {
      const res = await fetch("/api/dashboard", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "connect-ewallet",
          userId: data.user.id,
          ...wData,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal menghubungkan e-wallet.");
      }

      showToast(`Berhasil menghubungkan ${wData.namaProvider} ke Vault!`);
      await fetchDashboardData();
    } finally {
      setIsSyncing(false);
    }
  };

  if (isLoading || !data) {
    return (
      <div className="min-h-screen bg-[#f5f8f3] flex flex-col items-center justify-center gap-3">
        <svg className="animate-spin w-8 h-8 text-[#009339]" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
        <span className="text-xs font-bold text-[#022f3a]">Memuat Dashboard U-LET...</span>
      </div>
    );
  }

  // Nama depan untuk greeting
  const firstName = data.user.nama ? data.user.nama.split(" ")[0] : "Pengguna";

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#edf3e9] via-[#f5f7f1] to-[#e9f0e8] text-[#022f3a] font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-24 sm:bottom-8 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-[#073f43] text-white text-xs font-bold shadow-2xl border border-white/10 animate-fadeIn"
        >
          {toastMessage}
        </div>
      )}

      {/* Sidebar (WF 5: Stay/Non-Scroll) */}
      <DashboardSidebar
        activeView={activeView}
        setActiveView={setActiveView}
        onOpenVault={() => setActiveModal("vault")}
        subscriptionCount={data.subscriptionReminderCount ?? 0}
      />

      {/* Main Area */}
      <div className="md:ml-[238px] min-h-screen flex flex-col">
        {/* Header Topbar (WF 5: Stay at Top/Non-Scroll) */}
        <DashboardHeader
          user={data.user}
          onOpenNotifications={() => setActiveModal("notifications")}
          onToggleKycSimulation={handleToggleKyc}
        />

        {/* Scrollable Content Container (WF 5) */}
        <main className="flex-1 p-5 sm:p-8 max-w-6xl w-full mx-auto pb-28">
          {/* Welcome Greeting & Date (WF 5) */}
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
            <div>
              <span className="text-[10px] tracking-[0.16em] uppercase font-extrabold text-[#009339] block mb-1">
                YOUR MONEY OVERVIEW
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#022f3a] font-display leading-tight">
                Halo, {firstName} <span className="text-[#84d75e]">✳</span>
              </h1>
              <p className="text-xs text-[#71858a] mt-0.5">
                Semua sumber dana, satu tampilan yang lebih mudah dikendalikan.
              </p>
            </div>

            {/* Keterangan Hari Sejajar Welcome Greeting (WF 5) */}
            <div className="flex items-center gap-2 py-2 px-3.5 rounded-xl bg-white border border-[#dce8de] text-xs font-bold text-[#567075] shadow-xs self-start sm:self-auto">
              <svg className="w-4 h-4 text-[#009339]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect height="17" rx="2" width="18" x="3" y="4" />
                <path d="M16 2v4M8 2v4M3 10h18" />
              </svg>
              <span>{formattedDate}</span>
            </div>
          </div>

          {/* Section 1: Saldo & Akses Cepat (WF 5, AC-02, AC-03, AC-04, AC-05) */}
          <HeroLiquidityCard
            totalSaldo={data.settings.totalSaldoAgregasi}
            modePrivasi={data.settings.modePrivasiSaldo}
            onTogglePrivasi={handleTogglePrivacy}
            ewallets={data.ewallets}
            onOpenTopUp={() => setActiveModal("topup")}
            onOpenTransfer={() => setActiveModal("transfer")}
            onOpenVault={() => router.push("/akun-tertaut")}
            isSyncing={isSyncing}
          />

          {/* Reminder Verifikasi KTP (WF 5, AC-06, BR-02: Muncul bila belum verifikasi) */}
          <KycReminderStrip
            statusKyc={data.user.statusKyc}
            onVerifyClick={() => router.push("/verifikasi-ktp")}
          />

          {/* Section 2: Layanan U-LET (WF 5: 8 Layanan) */}
          <ServicesGrid
            onSelectService={(serviceName) => {
              if (serviceName === "Transfer") {
                setActiveModal("transfer");
              } else if (serviceName === "Top Up") {
                setActiveModal("topup");
              } else if (serviceName === "Split Bill") {
                setActiveModal("split-bill");
              } else if (serviceName === "Pulsa") {
                setActiveModal("pulsa");
              } else if (serviceName === "Paket Data") {
                setActiveModal("paket-data");
              } else if (serviceName === "Top Up Game") {
                setActiveModal("game");
              } else if (serviceName === "Listrik PLN") {
                setActiveModal("pln");
              } else if (serviceName === "Air PDAM") {
                setActiveModal("pdam");
              } else if (serviceName === "Donasi Pohon") {
                setActiveModal("donasi-pohon");
              } else if (serviceName === "Withdraw") {
                setActiveModal("withdraw");
              } else if (serviceName === "QRIS" || serviceName === "Scan QRIS") {
                router.push("/qris");
              } else {
                showToast(`Membuka modul layanan ${serviceName}`);
              }
            }}
          />

          {/* Section 3: Overview Fitur (WF 5: 2 Fitur Sejajar di Kiri & Kanan) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 my-6">
            {/* Ringkasan Riwayat Transaksi */}
            <RecentTransactionsWidget
              activities={data.activities}
              onViewAll={() => router.push("/riwayat-transaksi")}
            />

            {/* Ringkasan Subscription Reminder (Kalender) */}
            <SubscriptionCalendarWidget
              subscriptions={data.subscriptions}
              onManage={() => router.push("/subscription-reminder")}
            />
          </div>

          {/* Section 4: Overview News & Insight (WF 5: Top 3 Berita) */}
          <NewsInsightSection onViewAll={() => router.push("/news-insight")} />
        </main>
      </div>

      {/* Menu QRIS Floating Action Button (WF 5 & WF 8: Navigasi ke halaman QRIS) */}
      <QrisFab onScanClick={() => router.push("/qris")} />

      {/* Transfer Full Modal (US-09) */}
      <TransferContainer
        isOpen={activeModal === "transfer"}
        onClose={() => {
          setActiveModal(null);
          fetchDashboardData();
        }}
        onSuccess={() => {
          fetchDashboardData();
        }}
      />

      {/* Top Up Full Modal (US-10) */}
      <TopupContainer
        isOpen={activeModal === "topup"}
        onClose={() => {
          setActiveModal(null);
          fetchDashboardData();
        }}
        onSuccess={() => {
          fetchDashboardData();
        }}
      />

      {/* Smart AI Recommendation QRIS Modal (US-11) */}
      <QrisRecommendationModal
        isOpen={activeModal === "qris"}
        onClose={() => {
          setActiveModal(null);
          fetchDashboardData();
        }}
        onSuccess={() => {
          fetchDashboardData();
        }}
      />

      {/* Split Bill Full Modal (US-14) */}
      <SplitBillContainer
        isOpen={activeModal === "split-bill"}
        onClose={() => {
          setActiveModal(null);
          fetchDashboardData();
        }}
        onSuccess={() => {
          fetchDashboardData();
        }}
      />

      {/* Isi Ulang Pulsa Full Modal (US-15) */}
      <PulsaContainer
        isOpen={activeModal === "pulsa"}
        onClose={() => {
          setActiveModal(null);
          fetchDashboardData();
        }}
        onSuccess={() => {
          fetchDashboardData();
        }}
      />

      {/* Isi Ulang Paket Data Full Modal (US-16) */}
      <DataPackageContainer
        isOpen={activeModal === "paket-data"}
        onClose={() => {
          setActiveModal(null);
          fetchDashboardData();
        }}
        onSuccess={() => {
          fetchDashboardData();
        }}
      />

      {/* Top Up Game Full Modal (US-17) */}
      <GameContainer
        isOpen={activeModal === "game"}
        onClose={() => {
          setActiveModal(null);
          fetchDashboardData();
        }}
        onSuccess={() => {
          fetchDashboardData();
        }}
      />

      {/* Top Up PLN Full Modal (US-18) */}
      <PlnContainer
        isOpen={activeModal === "pln"}
        onClose={() => {
          setActiveModal(null);
          fetchDashboardData();
        }}
        onSuccess={() => {
          fetchDashboardData();
        }}
      />

      {/* Pembayaran PDAM Full Modal (US-19) */}
      <PdamContainer
        isOpen={activeModal === "pdam"}
        onClose={() => {
          setActiveModal(null);
          fetchDashboardData();
        }}
        onSuccess={() => {
          fetchDashboardData();
        }}
      />

      {/* Donasi Pohon Full Modal (US-20) */}
      <DonasiPohonContainer
        isOpen={activeModal === "donasi-pohon"}
        onClose={() => {
          setActiveModal(null);
          fetchDashboardData();
        }}
        onSuccess={() => {
          fetchDashboardData();
        }}
      />

      {/* Withdraw Full Modal (US-23) */}
      <WithdrawContainer
        isOpen={activeModal === "withdraw"}
        onClose={() => {
          setActiveModal(null);
          fetchDashboardData();
        }}
        onSuccess={() => {
          fetchDashboardData();
        }}
      />

      {/* Interactive Modals (QRIS, Top Up, Vault, Notifikasi) */}
      <DashboardModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
        user={data.user}
        ewallets={data.ewallets}
        onExecuteTransaction={handleExecuteTransaction}
        onConnectEwallet={handleConnectEwallet}
        onShowToast={showToast}
      />
    </div>
  );
};

export default DashboardContainer;
