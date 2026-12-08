"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Bell, ChevronDown, Loader2 } from "lucide-react";
import { readClientSession } from "@/lib/client-session";
import { DashboardSidebar } from "@/modules/dashboard/components/DashboardSidebar";
import { SupportCategoryOption } from "../types";
import { HelpReportFormCard } from "./HelpReportFormCard";
import { FaqGuideCard } from "./FaqGuideCard";
import { CallCenterBanner } from "./CallCenterBanner";
import { ReportConfirmationModal } from "./ReportConfirmationModal";

export const PusatBantuanContainer: React.FC = () => {
  const router = useRouter();

  const [userId, setUserId] = useState<string>("user-demo-id");
  const [userInfo, setUserInfo] = useState({
    id: "",
    fullName: "Demo User",
    email: "demo@ulet.id",
    statusKyc: true,
  });

  const [categories, setCategories] = useState<SupportCategoryOption[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmTicketNo, setConfirmTicketNo] = useState<string | null>(null);

  const fetchHelpCenter = useCallback(async (uid: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/pusat-bantuan?userId=${encodeURIComponent(uid)}`
      );
      const json = await res.json();
      if (json.success && json.data) {
        setUserInfo(json.data.user);
        setCategories(json.data.categories || []);
      }
    } catch (err) {
      console.error("Gagal memuat Pusat Bantuan:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      const session = readClientSession();
      const uid = session.userId || "user-demo-id";
      setUserId(uid);
      void fetchHelpCenter(uid);
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchHelpCenter]);

  const initials = useMemo(() => {
    const parts = (userInfo.fullName || "U")
      .trim()
      .split(/\s+/)
      .slice(0, 2);
    return parts.map((p) => p[0]?.toUpperCase() || "").join("") || "U";
  }, [userInfo.fullName]);

  const handleSubmitValidReport = async (payload: {
    categoryCode: string;
    referenceId: string;
    description: string;
  }): Promise<boolean> => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/pusat-bantuan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit-ticket",
          userId: userInfo.id || userId,
          ...payload,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal mengirimkan laporan kendala.");
      }
      setConfirmTicketNo(json.data?.ticketNumber || null);
      return true;
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7f5] text-[#022f3a] flex">
      {/* Sidebar Workspace */}
      <DashboardSidebar
        activeView="help-center"
        setActiveView={(view) => {
          if (view === "dashboard") router.push("/dashboard");
          else if (view === "accounts") router.push("/akun-tertaut");
          else if (view === "budget") router.push("/smart-budgeting");
          else if (view === "transactions") router.push("/riwayat-transaksi");
          else if (view === "news") router.push("/news-insight");
          else if (view === "faq") router.push("/faq");
          else if (view === "settings") router.push("/pengaturan");
          else if (view === "profile") router.push("/profil");
        }}
        onOpenVault={() => router.push("/akun-tertaut")}
      />

      {/* Main Column */}
      <div className="md:ml-[238px] flex-1 min-w-0 flex flex-col">
        {/* Stay-at-top Header */}
        <header className="sticky top-0 z-30 h-[64px] bg-white/95 backdrop-blur-sm border-b border-[#e5ede6] px-4 sm:px-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#dce8de] bg-[#f7fbf7] hover:bg-[#ebf8e6] hover:border-[#7ed957] px-3 py-1.5 text-[12.5px] font-bold text-[#022f3a] transition-all cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Dashboard</span>
            </button>

            <span className="hidden sm:inline-flex items-center gap-1.5 text-[12.5px] text-[#6a8185] truncate">
              <b className="font-bold text-[#022f3a]">Pusat Bantuan</b>
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => router.push("/dashboard")}
              aria-label="Notifikasi"
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#dce8de] bg-white text-[#022f3a] hover:bg-[#f2f7f3] cursor-pointer"
            >
              <Bell className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => router.push("/profil")}
              className="inline-flex items-center gap-2.5 rounded-full border border-[#dce8de] bg-white hover:bg-[#f7fbf7] pl-1.5 pr-3 py-1 transition-colors cursor-pointer"
            >
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-[#022f3a] text-[#7ed957] text-[11px] font-extrabold">
                {initials}
              </span>
              <span className="hidden sm:block text-left">
                <b className="block text-[12px] font-bold text-[#022f3a] leading-tight">
                  {userInfo.fullName}
                </b>
                <small className="block text-[10px] text-[#5e777b] leading-tight">
                  {userInfo.statusKyc
                    ? "Akun terverifikasi"
                    : "Belum verifikasi"}
                </small>
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-[#6a8185]" />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main className="flex-1 px-4 sm:px-7 py-6 max-w-[1160px] w-full mx-auto space-y-5">
          {/* Page Heading */}
          <div>
            <span className="block text-[11px] font-extrabold tracking-[0.12em] text-[#009339] uppercase mb-1">
              WE&apos;RE HERE TO HELP
            </span>
            <h1 className="font-heading text-[26px] sm:text-[30px] font-extrabold text-[#022f3a] leading-tight">
              Pusat Bantuan
            </h1>
            <p className="text-[13.5px] text-[#5c7579] mt-1">
              Temukan panduan atau sampaikan kendala yang kamu alami. Kami siap
              bantu.
            </p>
          </div>

          {isLoading ? (
            <div className="rounded-[24px] border border-[#dce8de] bg-white py-20 flex flex-col items-center justify-center text-[#5c7579]">
              <Loader2 className="w-8 h-8 animate-spin text-[#009339] mb-3" />
              <p className="text-[14px] font-medium">
                Memuat layanan Pusat Bantuan...
              </p>
            </div>
          ) : (
            <>
              {/* Section 1: Area Bantuan Utama (Two Columns) */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
                <HelpReportFormCard
                  categories={categories}
                  isSubmitting={isSubmitting}
                  onSubmitValidReport={handleSubmitValidReport}
                />

                <FaqGuideCard onOpenFaq={() => router.push("/faq")} />
              </div>

              {/* Section 2: Informasi Call Center (Full Width) */}
              <CallCenterBanner />
            </>
          )}
        </main>
      </div>

      {/* Modal Konfirmasi Laporan */}
      <ReportConfirmationModal
        isOpen={confirmTicketNo !== null}
        ticketNumber={confirmTicketNo}
        onAcknowledge={() => setConfirmTicketNo(null)}
      />
    </div>
  );
};
