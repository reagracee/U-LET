"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, Loader2 } from "lucide-react";
import { NotificationCenterBell } from "@/components/notifications/NotificationCenterBell";
import {
  getInitials,
  readClientSession,
  useClientSession,
} from "@/lib/client-session";
import { DashboardSidebar } from "@/modules/dashboard/components/DashboardSidebar";
import { SupportCategoryOption } from "../types";
import { HelpReportFormCard } from "./HelpReportFormCard";
import { FaqGuideCard } from "./FaqGuideCard";
import { CallCenterBanner } from "./CallCenterBanner";
import { ReportConfirmationModal } from "./ReportConfirmationModal";

export const PusatBantuanContainer: React.FC = () => {
  const router = useRouter();
  const clientSession = useClientSession();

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

  const displayName =
    clientSession?.nama || userInfo.fullName || "User U-LET";
  const avatarUrl = clientSession?.urlFotoProfil || null;
  const isVerified = clientSession
    ? Boolean(clientSession.statusKyc)
    : userInfo.statusKyc;
  const resolvedUserId = userInfo.id || clientSession?.userId || userId;
  const initials = useMemo(() => getInitials(displayName), [displayName]);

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
      <DashboardSidebar activeView="help-center" />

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
              <b className="font-bold text-[#022f3a]">Pusat Bantuan</b>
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
