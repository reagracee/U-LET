"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, ArrowRight } from "lucide-react";
import {
  ConnectedAccountItem,
  ProviderItem,
  AkunTertautModalMode,
  AkunTertautSummaryData,
} from "../types";
import { DEFAULT_PROVIDERS } from "../services/akun-tertaut.service";
import { AkunTertautHeader } from "./AkunTertautHeader";
import { AkunTertautLiquidityCard } from "./AkunTertautLiquidityCard";
import { AkunTertautGrid } from "./AkunTertautGrid";
import { AkunTertautSecurityCard } from "./AkunTertautSecurityCard";
import { ModalPilihPenyedia } from "./ModalPilihPenyedia";
import { ModalOtorisasiPenyedia } from "./ModalOtorisasiPenyedia";
import { ModalKelolaAkun } from "./ModalKelolaAkun";
import { ModalKonfirmasiCabut } from "./ModalKonfirmasiCabut";
import { DashboardSidebar } from "@/modules/dashboard/components/DashboardSidebar";
import { KycReminderStrip } from "@/modules/dashboard/components/KycReminderStrip";
import { readClientSession, syncClientSession } from "@/lib/client-session";

export const AkunTertautContainer: React.FC = () => {
  const router = useRouter();

  // State utama
  const [accounts, setAccounts] = useState<ConnectedAccountItem[]>([]);
  const [summary, setSummary] = useState<AkunTertautSummaryData>({
    totalLikuiditas: 0,
    akunAktif: 0,
    terakhirSinkron: "Baru saja",
    modePrivasiSaldo: false,
  });
  const [user, setUser] = useState<{
    id: string;
    nama: string;
    email: string;
    nomorHp?: string;
    statusKyc?: boolean;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sensor saldo privasi
  const [hiddenBalance, setHiddenBalance] = useState(false);

  // State Modal
  const [modalMode, setModalMode] = useState<AkunTertautModalMode>(null);
  const [selectedProvider, setSelectedProvider] = useState<ProviderItem | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<ConnectedAccountItem | null>(null);
  const [revokedProviderIds, setRevokedProviderIds] = useState<Set<string>>(new Set());

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Muat data akun tertaut dari API
  const fetchAccountsData = async () => {
    try {
      const session = readClientSession();
      if (session.nama) {
        setUser((prev) => ({
          id: session.userId || prev?.id || "",
          nama: session.nama,
          email: session.email || prev?.email || "",
          nomorHp: session.nomorHp || prev?.nomorHp,
          statusKyc: session.statusKyc,
        }));
      }

      const query = session.userId ? `?userId=${session.userId}` : "";
      const res = await fetch(`/api/ewallet${query}`);
      if (res.ok) {
        const json = await res.json();
        if (json.data) {
          setAccounts(json.data.accounts || []);
          setSummary(json.data.summary);
          setHiddenBalance(json.data.summary?.modePrivasiSaldo ?? false);
          const nextUser = {
            id: json.data.user.id,
            nama: json.data.user.nama,
            email: json.data.user.email,
            nomorHp: json.data.user.nomorHp || session.nomorHp,
            statusKyc: json.data.user.statusKyc ?? session.statusKyc,
          };
          setUser(nextUser);
          syncClientSession(nextUser);
        }
      }
    } catch (err) {
      console.error("Gagal mengambil data akun tertaut:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchAccountsData();
  }, []);

  // Toggle Privasi Sensor Saldo
  const handleTogglePrivacy = async () => {
    const nextVal = !hiddenBalance;
    setHiddenBalance(nextVal);

    try {
      await fetch("/api/ewallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle-privacy",
          userId: user?.id,
          enabled: nextVal,
        }),
      });
      showToast(nextVal ? "Saldo telah disembunyikan" : "Saldo ditampilkan");
    } catch (err) {
      console.warn("Gagal mengubah preferensi privasi:", err);
    }
  };

  // Filter penyedia yang belum terhubung untuk Modal 1
  const availableProviders = useMemo(() => {
    return DEFAULT_PROVIDERS.filter(
      (p) => !accounts.some((a) => a.id.toLowerCase() === p.id.toLowerCase())
    );
  }, [accounts]);

  // Buka Modal 1: Pilih Penyedia (hanya jika akun sudah terverifikasi KTP)
  const handleOpenAddProvider = () => {
    if (user && !user.statusKyc) {
      showToast("Akun Anda belum terverifikasi KTP. Silakan lakukan verifikasi identitas untuk menautkan akun.");
      return;
    }
    setModalMode("providers");
  };

  // Buka Modal 2: Otorisasi Penyedia setelah memilih dari Modal 1
  const handleSelectProvider = (provider: ProviderItem) => {
    setSelectedProvider(provider);
    setModalMode("authorize");
  };

  // Eksekusi Otorisasi & Hubungkan Akun (Modal 2 CTA)
  const handleSubmitConnect = async (identifier: string) => {
    if (!selectedProvider) return;

    try {
      const res = await fetch("/api/ewallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "connect",
          userId: user?.id,
          providerId: selectedProvider.id,
          identifier,
          consentGiven: true,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal menghubungkan penyedia.");
      }

      // Hapus dari revoked set jika ada
      revokedProviderIds.delete(selectedProvider.id);
      setRevokedProviderIds(new Set(revokedProviderIds));

      setModalMode(null);
      await fetchAccountsData();
      showToast(`${selectedProvider.name} berhasil ditautkan.`);
    } catch (err: any) {
      showToast(err.message || "Gagal menghubungkan akun.");
    }
  };

  // Buka Modal 3: Kelola Akun
  const handleManageAccount = (account: ConnectedAccountItem) => {
    setSelectedAccount(account);
    setModalMode("manage");
  };

  // Buka Modal 4: Konfirmasi Cabut Akses dari Modal 3
  const handleAskUnlink = (account: ConnectedAccountItem) => {
    setSelectedAccount(account);
    setModalMode("confirm-unlink");
  };

  // Eksekusi Cabut Akses (Modal 4 CTA)
  const handleConfirmUnlink = async (account: ConnectedAccountItem) => {
    try {
      const res = await fetch("/api/ewallet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "disconnect",
          userId: user?.id,
          accountId: account.id,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal mencabut akses akun.");
      }

      // Tandai revoked provider agar bisa ditautkan kembali
      revokedProviderIds.add(account.id);
      setRevokedProviderIds(new Set(revokedProviderIds));

      setModalMode(null);
      await fetchAccountsData();
      showToast(
        `Akses ${account.name} dicabut. Kamu dapat menautkannya kembali lewat Tambah Sumber Dana.`
      );
    } catch (err: any) {
      showToast(err.message || "Gagal mencabut akses akun.");
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#f5f8f3] flex flex-col items-center justify-center gap-3">
        <svg className="animate-spin w-8 h-8 text-[#009339]" viewBox="0 0 24 24" fill="none">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
        </svg>
        <span className="text-xs font-bold text-[#022f3a]">Memuat Akun Tertaut...</span>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#edf3e9] via-[#f5f7f1] to-[#e9f0e8] text-[#022f3a] font-sans">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-[#073f43] text-white text-xs font-bold shadow-2xl border border-white/10 animate-fadeIn"
        >
          {toastMessage}
        </div>
      )}

      {/* Sidebar (WF 7: Stay/Non-Scroll dengan menu Akun Tertaut aktif) */}
      <DashboardSidebar
        activeView="akun-tertaut"
        setActiveView={(view) => {
          if (view === "dashboard") router.push("/dashboard");
          else if (view === "akun-tertaut") router.push("/akun-tertaut");
          else router.push(`/dashboard?view=${view}`);
        }}
        onOpenVault={() => {
          // Already on Akun Tertaut
        }}
      />

      {/* Main Area */}
      <div className="md:ml-[238px] min-h-screen flex flex-col pb-16">
        {/* Header Topbar (WF 7) */}
        <AkunTertautHeader
          user={user}
          onNotificationClick={() => showToast("Belum ada notifikasi baru.")}
          onProfileClick={() => router.push("/profil")}
        />

        {/* Content - Akun Tertaut (Type: Scroll) */}
        <main className="max-w-[1450px] w-full mx-auto px-4 sm:px-8">
          {/* Page Heading (WF 7) */}
          <div className="mb-6">
            <span className="text-[10px] tracking-[0.16em] font-extrabold text-[#009339] uppercase">
              VAULT & INTEGRASI AKUN
            </span>
            <h1 className="font-heading font-black text-2xl sm:text-3xl text-[#022f3a] tracking-tight mt-1 mb-1.5">
              Akun Tertaut
            </h1>
            <p className="text-xs sm:text-sm text-[#71858a]">
              Kelola dompet digital dan rekening bank yang terhubung untuk agregasi likuiditas dan otomatisasi transaksi.
            </p>
          </div>

          {/* Pengingat Verifikasi KTP jika belum KYC */}
          {user && !user.statusKyc && (
            <div className="mb-6 p-5 sm:p-6 rounded-2xl bg-[#fff9ee] border border-[#f5dfa6] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 animate-fadeIn">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-[#fae8be] text-[#8f6200] flex items-center justify-center flex-shrink-0 mt-0.5">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <strong className="block text-sm font-bold text-[#6d4d05]">
                    Akun Anda Belum Terverifikasi KTP
                  </strong>
                  <p className="text-xs text-[#8f6f26] leading-relaxed mt-0.5">
                    Verifikasi identitas resmi Anda diperlukan untuk dapat menautkan akun dompet digital atau rekening bank baru.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => router.push("/verifikasi-ktp")}
                className="px-4 py-2.5 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-extrabold shadow-sm flex items-center gap-2 whitespace-nowrap cursor-pointer transition-all self-stretch sm:self-auto justify-center active:scale-98"
              >
                <span>Verifikasi Identitas Sekarang</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          )}

          {/* Section 1: Total Likuiditas Teragregasi (Full Width) */}
          <AkunTertautLiquidityCard
            totalLikuiditas={summary.totalLikuiditas}
            akunAktif={summary.akunAktif}
            terakhirSinkron={summary.terakhirSinkron}
            hiddenBalance={hiddenBalance}
            onTogglePrivacy={handleTogglePrivacy}
          />

          {/* Section 2: Semua Sumber Dana (Grid Dua Kolom) */}
          <AkunTertautGrid
            accounts={accounts}
            totalLikuiditas={summary.totalLikuiditas}
            hiddenBalance={hiddenBalance}
            onOpenAddProvider={handleOpenAddProvider}
            onManageAccount={handleManageAccount}
            onPriorityClick={() => showToast("Fitur atur prioritas sumber dana telah tersimpan.")}
          />

          {/* Section 3: Informasi Keamanan dan Sumber Dana */}
          <AkunTertautSecurityCard />
        </main>
      </div>

      {/* MODAL 1: Tambah Sumber Dana / Pilih Penyedia (WF 7) */}
      {modalMode === "providers" && (
        <ModalPilihPenyedia
          availableProviders={availableProviders}
          revokedProviderIds={revokedProviderIds}
          onSelectProvider={handleSelectProvider}
          onClose={() => setModalMode(null)}
        />
      )}

      {/* MODAL 2: Otorisasi Penyedia (WF 7) */}
      {modalMode === "authorize" && selectedProvider && (
        <ModalOtorisasiPenyedia
          provider={selectedProvider}
          isReconnect={revokedProviderIds.has(selectedProvider.id)}
          defaultPhone={user?.nomorHp || ""}
          onClose={() => setModalMode(null)}
          onSubmitConnect={handleSubmitConnect}
          showToast={showToast}
        />
      )}

      {/* MODAL 3: Kelola Sumber Dana (WF 7) */}
      {modalMode === "manage" && selectedAccount && (
        <ModalKelolaAkun
          account={selectedAccount}
          hiddenBalance={hiddenBalance}
          onClose={() => setModalMode(null)}
          onAskUnlink={handleAskUnlink}
        />
      )}

      {/* MODAL 4: Konfirmasi Cabut Akses (WF 7) */}
      {modalMode === "confirm-unlink" && selectedAccount && (
        <ModalKonfirmasiCabut
          account={selectedAccount}
          onBackToManage={() => setModalMode("manage")}
          onConfirmUnlink={handleConfirmUnlink}
        />
      )}
    </div>
  );
};
