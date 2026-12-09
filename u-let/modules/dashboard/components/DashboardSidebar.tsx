"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand";
import { readClientSession } from "@/lib/client-session";

interface DashboardSidebarProps {
  activeView: string;
  setActiveView?: (view: string) => void;
  onOpenVault?: () => void;
  subscriptionCount?: number;
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  activeView,
  setActiveView,
  onOpenVault,
  subscriptionCount,
}) => {
  const [fetchedCount, setFetchedCount] = useState<number | null>(null);

  useEffect(() => {
    if (subscriptionCount !== undefined) return;
    const session = readClientSession();
    const query = session.userId
      ? `?userId=${encodeURIComponent(session.userId)}`
      : "";
    fetch(`/api/notifications${query}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          setFetchedCount(json.data.subscriptionReminderCount || 0);
        }
      })
      .catch(() => {});
  }, [subscriptionCount]);

  const effectiveSubCount =
    subscriptionCount !== undefined ? subscriptionCount : fetchedCount ?? 0;

  return (
    <aside className="fixed top-0 bottom-0 left-0 w-[238px] p-5 pb-4 bg-gradient-to-b from-[#073d44] via-[#06484b] to-[#07363e] text-[#d7e9df] flex-col z-20 shadow-xl hidden md:flex">
      {/* Background radial dots texture */}
      <div
        className="absolute inset-0 opacity-10 pointer-events-none"
        style={{
          backgroundImage: "radial-gradient(rgba(255,255,255,0.5) 0.7px, transparent 0.7px)",
          backgroundSize: "16px 16px",
        }}
      />

      {/* Brand Logo Lockup at Top Left - Mengarah ke Landing Page (sesuai MU 5: height 60px, logo max-height 42px) */}
      <div className="relative z-10 px-2 mb-7">
        <Link
          href="/"
          title="Kembali ke Beranda U-LET"
          className="bg-white rounded-xl h-[60px] px-[10px] py-[8px] flex items-center justify-center shadow-[0_6px_18px_rgba(0,0,0,0.08)] hover:opacity-95 transition-opacity"
        >
          <BrandLogo
            variant="default"
            width={185}
            height={74}
            priority
            className="w-full h-full flex items-center justify-center"
            imgClassName="w-full h-auto !max-h-[42px] object-contain"
          />
        </Link>
      </div>

      {/* Nav Group */}
      <nav className="relative z-10 flex flex-col gap-1">
        <Link
          href="/dashboard"
          onClick={() => setActiveView?.("dashboard")}
          className={`w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold transition-all ${activeView === "dashboard"
            ? "bg-gradient-to-r from-[#7ed957]/25 to-[#7ed957]/10 text-[#c8f6ad] border-l-4 border-[#7ed957] font-bold"
            : "text-[#c2d8d2] hover:bg-white/10 hover:text-white"
            }`}
        >
          <svg className={`w-4 h-4 ${activeView === "dashboard" ? "text-[#7ed957]" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1Z" />
          </svg>
          <span>Dashboard</span>
        </Link>

        {activeView === "akun-tertaut" && onOpenVault ? (
          <button
            type="button"
            onClick={onOpenVault}
            className="w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-bold transition-all bg-gradient-to-r from-[#7ed957]/25 to-[#7ed957]/10 text-[#c8f6ad] border-l-4 border-[#7ed957]"
          >
            <svg className="w-4 h-4 text-[#7ed957]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect height="15" rx="2" width="18" x="3" y="5" />
              <path d="M3 8h18M16 14h2M7 5V3h10v2" />
            </svg>
            <span>Akun Tertaut</span>
          </button>
        ) : (
          <Link
            href="/akun-tertaut"
            className={`w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold transition-all ${activeView === "akun-tertaut"
              ? "bg-gradient-to-r from-[#7ed957]/25 to-[#7ed957]/10 text-[#c8f6ad] border-l-4 border-[#7ed957] font-bold"
              : "text-[#c2d8d2] hover:bg-white/10 hover:text-white"
              }`}
          >
            <svg className={`w-4 h-4 ${activeView === "akun-tertaut" ? "text-[#7ed957]" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect height="15" rx="2" width="18" x="3" y="5" />
              <path d="M3 8h18M16 14h2M7 5V3h10v2" />
            </svg>
            <span>Akun Tertaut</span>
          </Link>
        )}

        <Link
          href="/smart-budgeting"
          className={`w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold transition-all ${
            activeView === "budget"
              ? "bg-gradient-to-r from-[#7ed957]/25 to-[#7ed957]/10 text-[#c8f6ad] border-l-4 border-[#7ed957] font-bold"
              : "text-[#c2d8d2] hover:bg-white/10 hover:text-white"
          }`}
        >
          <svg className={`w-4 h-4 ${activeView === "budget" ? "text-[#7ed957]" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3v9h9A9 9 0 1 1 12 3Z" />
            <path d="M16 3.5A9 9 0 0 1 20.5 8H16Z" />
          </svg>
          <span>Smart Budgeting</span>
        </Link>

        <Link
          href="/riwayat-transaksi"
          onClick={() => setActiveView?.("transactions")}
          className={`w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold transition-all ${
            activeView === "transactions"
              ? "bg-gradient-to-r from-[#7ed957]/25 to-[#7ed957]/10 text-[#c8f6ad] border-l-4 border-[#7ed957] font-bold"
              : "text-[#c2d8d2] hover:bg-white/10 hover:text-white"
          }`}
        >
          <svg className={`w-4 h-4 ${activeView === "transactions" ? "text-[#7ed957]" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5M12 7v5l3 2" />
          </svg>
          <span>Riwayat Transaksi</span>
        </Link>

        <Link
          href="/subscription-reminder"
          className={`w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold transition-all ${
            activeView === "subscriptions"
              ? "bg-gradient-to-r from-[#7ed957]/25 to-[#7ed957]/10 text-[#c8f6ad] border-l-4 border-[#7ed957] font-bold"
              : "text-[#c2d8d2] hover:bg-white/10 hover:text-white"
          }`}
        >
          <svg className={`w-4 h-4 ${activeView === "subscriptions" ? "text-[#7ed957]" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect height="17" rx="2" width="18" x="3" y="4" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          <span>Subscription Reminder</span>
          {effectiveSubCount > 0 && (
            <span className="ml-auto bg-[#7ed957] text-[#022f3a] px-1.5 py-0.5 rounded-full text-[9px] font-extrabold">
              {effectiveSubCount}
            </span>
          )}
        </Link>

        <Link
          href="/news-insight"
          onClick={() => setActiveView?.("news")}
          className={`w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold transition-all ${
            activeView === "news"
              ? "bg-gradient-to-r from-[#7ed957]/25 to-[#7ed957]/10 text-[#c8f6ad] border-l-4 border-[#7ed957] font-bold"
              : "text-[#c2d8d2] hover:bg-white/10 hover:text-white"
          }`}
        >
          <svg className={`w-4 h-4 ${activeView === "news" ? "text-[#7ed957]" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 4h14a2 2 0 0 1 2 2v14H6a2 2 0 0 1-2-2z" />
            <path d="M4 7H2v11a2 2 0 0 0 2 2M8 8h8M8 12h8M8 16h5" />
          </svg>
          <span>News &amp; Insight</span>
        </Link>

        <Link
          href="/faq"
          onClick={() => setActiveView?.("faq")}
          className={`w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold transition-all ${
            activeView === "faq"
              ? "bg-gradient-to-r from-[#7ed957]/25 to-[#7ed957]/10 text-[#c8f6ad] border-l-4 border-[#7ed957] font-bold"
              : "text-[#c2d8d2] hover:bg-white/10 hover:text-white"
          }`}
        >
          <svg className={`w-4 h-4 ${activeView === "faq" ? "text-[#7ed957]" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <path d="M9.6 9a2.5 2.5 0 1 1 4.3 1.7c-1.1 1-1.9 1.2-1.9 2.8M12 17h.01" />
          </svg>
          <span>FAQ</span>
        </Link>
      </nav>

      {/* Bottom Part */}
      <div className="relative z-10 mt-auto pt-4">
        {/* Help Card */}
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 mb-3 text-left">
          <strong className="block text-xs text-white mb-1">Butuh bantuan?</strong>
          <p className="text-[10px] text-[#a9c7bf] leading-relaxed mb-2.5">
            Temukan jawaban dan panduan penggunaan U-LET.
          </p>
          <Link
            href="/pusat-bantuan"
            className="block w-full text-center bg-[#7ed957]/15 hover:bg-[#7ed957]/25 text-[#cbf6b2] text-[10px] font-bold py-1.5 px-2.5 rounded-lg transition-colors cursor-pointer"
          >
            Buka pusat bantuan ↗
          </Link>
        </div>

        <div className="text-[9px] tracking-[0.15em] uppercase text-[#7eb8ab] font-extrabold px-3 mb-1.5">
          PREFERENSI
        </div>

        <Link
          href="/pengaturan"
          className={`w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold transition-all ${
            activeView === "settings"
              ? "bg-gradient-to-r from-[#7ed957]/25 to-[#7ed957]/10 text-[#c8f6ad] border-l-4 border-[#7ed957] font-bold"
              : "text-[#c2d8d2] hover:bg-white/10 hover:text-white"
          }`}
        >
          <svg className={`w-4 h-4 ${activeView === "settings" ? "text-[#7ed957]" : ""}`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
            <path d="M19.4 13.6a7.7 7.7 0 0 0 0-3.2l1.7-1.3-1.8-3.1-2 .8a7.8 7.8 0 0 0-2.8-1.6L14.2 3h-4.4l-.3 2.2a7.8 7.8 0 0 0-2.8 1.6l-2-.8-1.8 3.1 1.7 1.3a7.7 7.7 0 0 0 0 3.2l-1.7 1.3 1.8 3.1 2-.8a7.8 7.8 0 0 0 2.8 1.6l.3 2.2h4.4l.3-2.2a7.8 7.8 0 0 0 2.8-1.6l2 .8 1.8-3.1-1.7-1.3Z" />
          </svg>
          <span>Pengaturan</span>
        </Link>
      </div>
    </aside>
  );
};

export default DashboardSidebar;
