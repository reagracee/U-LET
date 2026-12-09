"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpDown,
  BadgeCheck,
  BellRing,
  ChevronRight,
  Eye,
  FileText,
  KeyRound,
  Link2,
  Loader2,
  Lock,
  MailCheck,
  Megaphone,
  PieChart,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  User,
  Users,
} from "lucide-react";
import { ProviderLogo } from "@/components/brand";
import { NotificationCenterBell } from "@/components/notifications/NotificationCenterBell";
import {
  getInitials,
  readClientSession,
  useClientSession,
} from "@/lib/client-session";
import { DashboardSidebar } from "@/modules/dashboard/components/DashboardSidebar";
import {
  PengaturanFundingAccount,
  PengaturanPreferenceKey,
  PengaturanPreferencesState,
} from "../types";
import { PreferenceSwitch } from "./PreferenceSwitch";
import { PriorityOrderModal } from "./PriorityOrderModal";
import { ChangePinModal } from "./ChangePinModal";
import { PolicyInfoModal } from "./PolicyInfoModal";

const DEFAULT_PREFS: PengaturanPreferencesState = {
  profilePhoto: false,
  splitBill: false,
  subscription: true,
  smartBudgeting: true,
  transactions: true,
  updates: false,
  marketing: false,
};

export const PengaturanContainer: React.FC = () => {
  const router = useRouter();
  const clientSession = useClientSession();

  const [userId, setUserId] = useState<string>("user-demo-id");
  const [userInfo, setUserInfo] = useState({
    id: "",
    fullName: "Demo User",
    email: "demo@ulet.id",
    statusKyc: true,
    pinUpdatedAt: "",
    isDemo: false,
  });

  const [linkedSourcesCount, setLinkedSourcesCount] = useState<number>(5);
  const [accounts, setAccounts] = useState<PengaturanFundingAccount[]>([]);
  const [priorityOrder, setPriorityOrder] = useState<string[]>([]);
  const [preferences, setPreferences] =
    useState<PengaturanPreferencesState>(DEFAULT_PREFS);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isPriorityModalOpen, setIsPriorityModalOpen] =
    useState<boolean>(false);
  const [isSavingPriority, setIsSavingPriority] = useState<boolean>(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState<boolean>(false);
  const [activePolicy, setActivePolicy] = useState<"terms" | "privacy" | null>(
    null
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const fetchSettings = useCallback(async (uid: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/pengaturan?userId=${encodeURIComponent(uid)}`
      );
      const json = await res.json();
      if (json.success && json.data) {
        setUserInfo(json.data.user);
        setLinkedSourcesCount(Number(json.data.linkedSourcesCount || 0));
        setAccounts(json.data.accounts || []);
        setPriorityOrder(json.data.priorityOrder || []);
        setPreferences(json.data.preferences || DEFAULT_PREFS);
      }
    } catch (err) {
      console.error("Gagal memuat pengaturan:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const session = readClientSession();
      const uid = session.userId || "user-demo-id";
      setUserId(uid);
      void fetchSettings(uid);
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchSettings]);

  const displayName =
    clientSession?.nama || userInfo.fullName || "User U-LET";
  const avatarUrl = clientSession?.urlFotoProfil || null;
  const isVerified = clientSession
    ? Boolean(clientSession.statusKyc)
    : userInfo.statusKyc;
  const resolvedUserId = userInfo.id || clientSession?.userId || userId;
  const initials = useMemo(() => getInitials(displayName), [displayName]);

  const prioritizedAccounts = useMemo(() => {
    const byId = new Map(accounts.map((acc) => [acc.id, acc]));
    const ordered = priorityOrder
      .map((id) => byId.get(id))
      .filter((acc): acc is PengaturanFundingAccount => Boolean(acc));
    const orderedIds = new Set(ordered.map((a) => a.id));
    for (const acc of accounts) {
      if (!orderedIds.has(acc.id)) {
        ordered.push(acc);
      }
    }
    return ordered;
  }, [accounts, priorityOrder]);

  const handleTogglePreference = async (key: PengaturanPreferenceKey) => {
    const nextValue = !preferences[key];
    setPreferences((prev) => ({ ...prev, [key]: nextValue }));

    try {
      const res = await fetch("/api/pengaturan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "toggle-preference",
          userId: userInfo.id || userId,
          key,
          value: nextValue,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal memperbarui preferensi.");
      }
      if (json.data?.preferences) {
        setPreferences(json.data.preferences);
      }
    } catch (err) {
      setPreferences((prev) => ({ ...prev, [key]: !nextValue }));
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan preferensi."
      );
    }
  };

  const handleSavePriority = async (nextOrder: string[]) => {
    setIsSavingPriority(true);
    try {
      const res = await fetch("/api/pengaturan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update-priority",
          userId: userInfo.id || userId,
          priorityOrder: nextOrder,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal menyimpan urutan prioritas.");
      }
      setPriorityOrder(json.data?.priorityOrder || nextOrder);
      setIsPriorityModalOpen(false);
      showToast("Prioritas sumber dana berhasil diperbarui.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal menyimpan prioritas."
      );
    } finally {
      setIsSavingPriority(false);
    }
  };

  const handleChangePin = async (payload: {
    currentPin: string;
    newPin: string;
    confirmNewPin: string;
  }) => {
    const res = await fetch("/api/pengaturan", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "change-pin",
        userId: userInfo.id || userId,
        ...payload,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Gagal memperbarui PIN keamanan.");
    }
    if (json.data?.pinUpdatedAt) {
      setUserInfo((prev) => ({
        ...prev,
        pinUpdatedAt: json.data.pinUpdatedAt,
      }));
    }
    showToast("PIN Keamanan berhasil diperbarui.");
  };

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#022f3a] flex">
      {/* Sidebar Workspace */}
      <DashboardSidebar activeView="settings" />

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
              <b className="font-bold text-[#022f3a]">Pengaturan</b>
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
        <main className="flex-1 px-4 sm:px-7 py-6 max-w-[1180px] w-full mx-auto">
          {/* Page Heading */}
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 mb-6">
            <div>
              <span className="block text-[11px] font-extrabold tracking-[0.12em] text-[#009339] uppercase mb-1">
                ACCOUNT CONTROL
              </span>
              <h1 className="font-heading text-[26px] sm:text-[30px] font-extrabold text-[#022f3a] leading-tight">
                Pengaturan
              </h1>
              <p className="text-[13.5px] text-[#5c7579] mt-1">
                Atur keamanan akun, prioritas sumber dana, notifikasi, serta
                privasi penggunaan U-LET.
              </p>
            </div>

            <span className="self-start sm:self-end inline-flex items-center gap-2 rounded-full border border-[#cbe4c7] bg-[#eef9ea] px-4 py-1.5 text-[12.5px] font-bold text-[#009339] shrink-0">
              <Link2 className="w-3.5 h-3.5" />
              <span>{linkedSourcesCount} sumber dana tertaut</span>
            </span>
          </div>

          {isLoading ? (
            <div className="rounded-[24px] border border-[#dce8de] bg-white py-20 flex flex-col items-center justify-center text-[#5c7579]">
              <Loader2 className="w-8 h-8 animate-spin text-[#009339] mb-3" />
              <p className="text-[14px] font-medium">
                Memuat pengaturan akun...
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
              {/* KOLOM KIRI: Section 1 & Section 2 */}
              <div className="space-y-5">
                {/* Section 1: Profil & Keamanan */}
                <section className="rounded-[22px] border border-[#dce8de] bg-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(2,47,58,0.03)]">
                  <div className="flex items-start gap-3 pb-4 border-b border-[#edf3ee]">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ebf8e6] text-[#009339] shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="font-heading text-[17px] font-bold text-[#022f3a]">
                        Profil &amp; Keamanan
                      </h2>
                      <p className="text-[12.5px] text-[#647d81]">
                        Kelola akses profil dan perlindungan akunmu.
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-[#eef4ef]">
                    {/* Baris Profil */}
                    <div className="py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3f8f4] text-[#45685a] shrink-0">
                          <User className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <b className="block text-[13.5px] font-bold text-[#022f3a]">
                            Profil
                          </b>
                          <small className="block text-[12px] text-[#698084]">
                            Lihat informasi dan identitas akun U-LET.
                          </small>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => router.push("/profil")}
                        className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#009339] hover:text-[#022f3a] shrink-0 cursor-pointer"
                      >
                        <span>Lihat Profil</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Baris Status E-KYC */}
                    <div className="py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3f8f4] text-[#45685a] shrink-0">
                          <BadgeCheck className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <b className="block text-[13.5px] font-bold text-[#022f3a]">
                            Status E-KYC
                          </b>
                          <small className="block text-[12px] text-[#698084]">
                            Verifikasi identitas akun U-LET.
                          </small>
                        </div>
                      </div>
                      <span
                        className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold shrink-0 ${
                          userInfo.statusKyc
                            ? "bg-[#e8f7e4] text-[#009339] border-[#c8e8c1]"
                            : "bg-[#fff8e4] text-[#b7791f] border-[#f4e0a8]"
                        }`}
                      >
                        {userInfo.statusKyc
                          ? "Terverifikasi"
                          : "Belum Verifikasi"}
                      </span>
                    </div>

                    {/* Baris PIN Keamanan -> Ubah PIN Masuk */}
                    <div className="py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3f8f4] text-[#45685a] shrink-0">
                          <KeyRound className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <b className="block text-[13.5px] font-bold text-[#022f3a]">
                            PIN Keamanan
                          </b>
                          <small className="block text-[12px] text-[#698084]">
                            Gunakan PIN untuk menjaga keamanan transaksi.
                          </small>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setIsPinModalOpen(true)}
                        className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#009339] hover:text-[#022f3a] shrink-0 cursor-pointer"
                      >
                        <span>Ubah PIN</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Baris Privasi Foto Profil */}
                    <div className="py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3f8f4] text-[#45685a] shrink-0">
                          <Eye className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <b className="block text-[13.5px] font-bold text-[#022f3a]">
                            Privasi Foto Profil
                          </b>
                          <small className="block text-[12px] text-[#698084]">
                            Izinkan pengguna lain melihat foto profilmu di
                            U-LET.
                          </small>
                        </div>
                      </div>
                      <PreferenceSwitch
                        checked={preferences.profilePhoto}
                        label="Privasi Foto Profil"
                        onToggle={() =>
                          void handleTogglePreference("profilePhoto")
                        }
                      />
                    </div>

                    {/* Baris Izin Split Bill */}
                    <div className="py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3f8f4] text-[#45685a] shrink-0">
                          <Users className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <b className="block text-[13.5px] font-bold text-[#022f3a]">
                            Izin Split Bill
                          </b>
                          <small className="block text-[12px] text-[#698084]">
                            Izinkan pengguna lain menambahkanmu sebagai anggota
                            transaksi Split Bill.
                          </small>
                        </div>
                      </div>
                      <PreferenceSwitch
                        checked={preferences.splitBill}
                        label="Izin Split Bill"
                        onToggle={() =>
                          void handleTogglePreference("splitBill")
                        }
                      />
                    </div>
                  </div>
                </section>

                {/* Section 2: Preferensi Notifikasi */}
                <section className="rounded-[22px] border border-[#dce8de] bg-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(2,47,58,0.03)]">
                  <div className="flex items-start gap-3 pb-4 border-b border-[#edf3ee]">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ebf8e6] text-[#009339] shrink-0">
                      <BellRing className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="font-heading text-[17px] font-bold text-[#022f3a]">
                        Preferensi Notifikasi
                      </h2>
                      <p className="text-[12.5px] text-[#647d81]">
                        Pilih informasi yang ingin kamu terima.
                      </p>
                    </div>
                  </div>

                  <div className="divide-y divide-[#eef4ef]">
                    {(
                      [
                        {
                          key: "subscription",
                          title: "Subscription Reminder",
                          desc: "Pengingat sebelum tagihan langganan jatuh tempo.",
                          icon: MailCheck,
                        },
                        {
                          key: "smartBudgeting",
                          title: "Smart Budgeting",
                          desc: "Ringkasan dan insight untuk memantau anggaran.",
                          icon: PieChart,
                        },
                        {
                          key: "transactions",
                          title: "Aktivitas Transaksi",
                          desc: "Pemberitahuan untuk aktivitas dan status transaksi.",
                          icon: ReceiptText,
                        },
                        {
                          key: "updates",
                          title: "Update & Edukasi U-LET",
                          desc: "Informasi fitur, panduan, dan pembaruan layanan.",
                          icon: Sparkles,
                        },
                        {
                          key: "marketing",
                          title: "Marketing U-LET",
                          desc: "Promo, penawaran, dan kampanye dari U-LET.",
                          icon: Megaphone,
                        },
                      ] as const
                    ).map((item) => {
                      const IconComp = item.icon;
                      return (
                        <div
                          key={item.key}
                          className="py-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3f8f4] text-[#45685a] shrink-0">
                              <IconComp className="w-4 h-4" />
                            </span>
                            <div className="min-w-0">
                              <b className="block text-[13.5px] font-bold text-[#022f3a]">
                                {item.title}
                              </b>
                              <small className="block text-[12px] text-[#698084]">
                                {item.desc}
                              </small>
                            </div>
                          </div>
                          <PreferenceSwitch
                            checked={preferences[item.key]}
                            label={item.title}
                            onToggle={() =>
                              void handleTogglePreference(item.key)
                            }
                          />
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* KOLOM KANAN: Section 3 & Section 4 */}
              <div className="space-y-5">
                {/* Section 3: Prioritas Sumber Dana */}
                <section className="rounded-[22px] border border-[#dce8de] bg-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(2,47,58,0.03)]">
                  <div className="flex items-start gap-3 pb-4 border-b border-[#edf3ee]">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ebf8e6] text-[#009339] shrink-0">
                      <ArrowUpDown className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="font-heading text-[17px] font-bold text-[#022f3a]">
                        Prioritas Sumber Dana
                      </h2>
                      <p className="text-[12.5px] text-[#647d81]">
                        Urutan pemakaian dari seluruh akun yang tertaut.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 py-3.5">
                    <span className="text-[12.5px] font-medium text-[#5c7579]">
                      Atur urutan seluruh akun tertaut yang menjadi prioritasmu.
                    </span>
                    <span className="inline-flex items-center rounded-full bg-[#eef8e8] border border-[#cde5c8] px-2.5 py-0.5 text-[10.5px] font-extrabold text-[#009339] shrink-0">
                      {prioritizedAccounts.length} AKUN
                    </span>
                  </div>

                  <div className="space-y-2.5 mb-4">
                    {prioritizedAccounts.map((acc, index) => (
                      <div
                        key={acc.id}
                        className="flex items-center gap-3 rounded-[14px] border border-[#e3ede4] bg-[#fafdfa] px-3.5 py-2.5"
                      >
                        <span
                          className={`inline-flex h-7 w-7 items-center justify-center rounded-lg text-[12px] font-extrabold shrink-0 ${
                            index === 0
                              ? "bg-[#7ed957] text-[#022f3a]"
                              : "bg-[#eaf3eb] text-[#3f6255]"
                          }`}
                        >
                          {index + 1}
                        </span>

                        <ProviderLogo
                          id={acc.id}
                          name={acc.name}
                          size="sm"
                          className="shrink-0"
                        />

                        <div className="flex-1 min-w-0">
                          <b className="block text-[13.5px] font-bold text-[#022f3a] truncate">
                            {acc.name}
                          </b>
                          <small className="block text-[11.5px] text-[#698084] truncate">
                            {acc.detail}
                          </small>
                        </div>

                        <span
                          className={`text-[11.5px] font-bold shrink-0 ${
                            index === 0 ? "text-[#009339]" : "text-[#698084]"
                          }`}
                        >
                          {index === 0
                            ? "Prioritas utama"
                            : `Urutan ${index + 1}`}
                        </span>
                      </div>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setIsPriorityModalOpen(true)}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] active:scale-[0.99] text-[#022f3a] font-bold text-[14px] py-3 px-4 transition-all cursor-pointer"
                  >
                    <ArrowUpDown className="w-4 h-4" />
                    <span>Atur Prioritas</span>
                  </button>
                </section>

                {/* Section 4: Izin & Privasi */}
                <section className="rounded-[22px] border border-[#dce8de] bg-white p-5 sm:p-6 shadow-[0_8px_24px_rgba(2,47,58,0.03)]">
                  <div className="flex items-start gap-3 pb-4 border-b border-[#edf3ee]">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#ebf8e6] text-[#009339] shrink-0">
                      <Lock className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="font-heading text-[17px] font-bold text-[#022f3a]">
                        Izin &amp; Privasi
                      </h2>
                      <p className="text-[12.5px] text-[#647d81]">
                        Tinjau akun yang terhubung dan dokumen kebijakan U-LET.
                      </p>
                    </div>
                  </div>

                  {/* Ringkasan Akun Tertaut */}
                  <div className="mt-4 mb-2 rounded-[16px] border border-[#d0e6ce] bg-gradient-to-br from-[#f2faee] to-[#e7f5e1] p-4 flex items-center gap-4">
                    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#022f3a] text-[#7ed957] font-heading text-[22px] font-extrabold shrink-0">
                      {linkedSourcesCount}
                    </div>
                    <div>
                      <b className="block font-heading text-[14.5px] font-bold text-[#022f3a]">
                        Akun Tertaut
                      </b>
                      <small className="block text-[12px] text-[#557468]">
                        Seluruh sumber dana yang terhubung ke akun U-LET.
                      </small>
                    </div>
                  </div>

                  <div className="divide-y divide-[#eef4ef]">
                    {/* Kelola Akun Tertaut */}
                    <div className="py-3.5 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3f8f4] text-[#45685a] shrink-0">
                          <Link2 className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <b className="block text-[13.5px] font-bold text-[#022f3a]">
                            Kelola Akun Tertaut
                          </b>
                          <small className="block text-[12px] text-[#698084]">
                            Lihat koneksi dan akses sumber dana.
                          </small>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => router.push("/akun-tertaut")}
                        className="inline-flex items-center gap-1 text-[12.5px] font-bold text-[#009339] hover:text-[#022f3a] shrink-0 cursor-pointer"
                      >
                        <span>Kelola</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    {/* Syarat & Ketentuan */}
                    <button
                      type="button"
                      onClick={() => setActivePolicy("terms")}
                      className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#f9fcf8] rounded-xl px-1 -mx-1 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3f8f4] text-[#45685a] shrink-0">
                          <FileText className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <b className="block text-[13.5px] font-bold text-[#022f3a]">
                            Syarat &amp; Ketentuan
                          </b>
                          <small className="block text-[12px] text-[#698084]">
                            Ketentuan penggunaan layanan U-LET.
                          </small>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#7c9497] shrink-0" />
                    </button>

                    {/* Kebijakan Privasi */}
                    <button
                      type="button"
                      onClick={() => setActivePolicy("privacy")}
                      className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#f9fcf8] rounded-xl px-1 -mx-1 transition-colors cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#f3f8f4] text-[#45685a] shrink-0">
                          <Lock className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <b className="block text-[13.5px] font-bold text-[#022f3a]">
                            Kebijakan Privasi
                          </b>
                          <small className="block text-[12px] text-[#698084]">
                            Ketahui cara data dan izin akun dikelola.
                          </small>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#7c9497] shrink-0" />
                    </button>
                  </div>
                </section>
              </div>
            </div>
          )}

          {/* Footer */}
          <footer className="mt-7 pt-4 border-t border-[#e2ece4] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-[12px] text-[#647d81]">
            <strong className="text-[#022f3a] font-bold">
              Pengaturan Akun U-LET
            </strong>
            <span>
              Preferensi, prioritas sumber dana, dan keamanan PIN tersimpan di
              akun Anda.
            </span>
          </footer>
        </main>
      </div>

      {/* Modal Atur Prioritas Sumber Dana */}
      <PriorityOrderModal
        isOpen={isPriorityModalOpen}
        accounts={accounts}
        savedOrder={priorityOrder}
        isSaving={isSavingPriority}
        onClose={() => setIsPriorityModalOpen(false)}
        onSave={handleSavePriority}
      />

      {/* Modal Kelola Akun: Ubah PIN Masuk */}
      <ChangePinModal
        isOpen={isPinModalOpen}
        isDemo={userInfo.isDemo}
        onClose={() => setIsPinModalOpen(false)}
        onSubmitPinChange={handleChangePin}
      />

      {/* Modal Informasi Kebijakan */}
      <PolicyInfoModal
        policyType={activePolicy}
        onClose={() => setActivePolicy(null)}
      />

      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#022f3a] text-white text-[13px] font-medium px-5 py-2.5 shadow-xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
};
