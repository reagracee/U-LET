"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand";
import { readClientSession } from "@/lib/client-session";

interface ProfileSidebarProps {
  onOpenSettingsModal?: () => void;
  onOpenHelpModal?: () => void;
}

export const ProfileSidebar: React.FC<ProfileSidebarProps> = ({
  onOpenSettingsModal,
  onOpenHelpModal,
}) => {
  const [subCount, setSubCount] = useState(0);

  useEffect(() => {
    const session = readClientSession();
    const query = session.userId
      ? `?userId=${encodeURIComponent(session.userId)}`
      : "";
    fetch(`/api/notifications${query}`)
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          setSubCount(json.data.subscriptionReminderCount || 0);
        }
      })
      .catch(() => {});
  }, []);

  return (
    <aside className="fixed top-0 bottom-0 left-0 w-[238px] p-5 pb-4 bg-gradient-to-b from-[#073d44] via-[#06484b] to-[#07363e] text-[#d7e9df] flex flex-col z-20 shadow-xl hidden md:flex border-r border-white/5">
      {/* Brand Logo */}
      <div className="mb-7 px-2">
        <div className="bg-white rounded-xl py-2 px-3 shadow-md border border-white/20 flex items-center justify-center">
          <BrandLogo width={120} height={46} priority />
        </div>
      </div>

      {/* Navigation Group - Catatan: Tidak ada menu yang ditandai aktif pada halaman User Profile (WF 6) */}
      <nav className="flex-1 space-y-1 overflow-y-auto pr-1">
        <Link
          href="/dashboard"
          className="w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold text-[#c2d8d2] hover:bg-white/10 hover:text-white transition-all"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect height="7" rx="1" width="7" x="3" y="3" />
            <rect height="7" rx="1" width="7" x="14" y="3" />
            <rect height="7" rx="1" width="7" x="14" y="14" />
            <rect height="7" rx="1" width="7" x="3" y="14" />
          </svg>
          <span>Dashboard</span>
        </Link>

        <Link
          href="/dashboard"
          className="w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold text-[#c2d8d2] hover:bg-white/10 hover:text-white transition-all"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect height="15" rx="2" width="18" x="3" y="5" />
            <path d="M3 8h18M16 14h2M7 5V3h10v2" />
          </svg>
          <span>Akun Tertaut</span>
        </Link>

        <Link
          href="/dashboard"
          className="w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold text-[#c2d8d2] hover:bg-white/10 hover:text-white transition-all"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 3v9h9A9 9 0 1 1 12 3Z" />
            <path d="M16 3.5A9 9 0 0 1 20.5 8H16Z" />
          </svg>
          <span>Smart Budgeting</span>
        </Link>

        <Link
          href="/dashboard"
          className="w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold text-[#c2d8d2] hover:bg-white/10 hover:text-white transition-all"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
            <path d="M3 3v5h5M12 7v5l3 2" />
          </svg>
          <span>Riwayat Transaksi</span>
        </Link>

        <Link
          href="/subscription-reminder"
          className="w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold text-[#c2d8d2] hover:bg-white/10 hover:text-white transition-all"
        >
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect height="17" rx="2" width="18" x="3" y="4" />
            <path d="M16 2v4M8 2v4M3 10h18" />
          </svg>
          <span className="truncate">Subscription Reminder</span>
          {subCount > 0 && (
            <span className="ml-auto rounded-full bg-[#7ed957] px-1.5 py-0.5 text-[9px] font-extrabold text-[#022f3a]">
              {subCount}
            </span>
          )}
        </Link>

        <Link
          href="/dashboard"
          className="w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold text-[#c2d8d2] hover:bg-white/10 hover:text-white transition-all"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2v-9c0-1.1.9-2 2-2h2" />
            <path d="M18 14h-8M15 18h-5M10 6h8v4h-8V6Z" />
          </svg>
          <span>News &amp; Insight</span>
        </Link>

        <button
          type="button"
          onClick={onOpenHelpModal}
          className="w-full py-2.5 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold text-[#c2d8d2] hover:bg-white/10 hover:text-white transition-all"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <path d="M9.6 9a2.5 2.5 0 1 1 4.3 1.7c-1.1 1-1.9 1.2-1.9 2.8M12 17h.01" />
          </svg>
          <span>FAQ</span>
        </button>
      </nav>

      {/* Bottom Part (WF 6) */}
      <div className="relative z-10 mt-auto pt-4 border-t border-white/10 space-y-2">
        {/* Card Bantuan */}
        <div className="p-3 rounded-xl bg-white/5 border border-white/10 text-left">
          <strong className="block text-xs text-white mb-1">Pusat Informasi</strong>
          <p className="text-[10px] text-[#a9c7bf] leading-relaxed mb-2">
            Kendali data pribadi dan keamanan akun U-LET.
          </p>
          <button
            type="button"
            onClick={onOpenHelpModal}
            className="w-full text-center bg-[#7ed957]/15 hover:bg-[#7ed957]/25 text-[#cbf6b2] text-[10px] font-bold py-1.5 px-2.5 rounded-lg transition-colors cursor-pointer"
          >
            Buka pusat bantuan ↗
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenSettingsModal}
          className="w-full py-2 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold text-[#c2d8d2] hover:bg-white/10 hover:text-white transition-all cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7Z" />
            <path d="M19.4 13.6a7.7 7.7 0 0 0 0-3.2l1.7-1.3-1.8-3.1-2 .8a7.8 7.8 0 0 0-2.8-1.6L14.2 3h-4.4l-.3 2.2a7.8 7.8 0 0 0-2.8 1.6l-2-.8-1.8 3.1 1.7 1.3a7.7 7.7 0 0 0 0 3.2l-1.7 1.3 1.8 3.1 2-.8a7.8 7.8 0 0 0 2.8 1.6l.3 2.2h4.4l.3-2.2a7.8 7.8 0 0 0 2.8-1.6l2 .8 1.8-3.1-1.7-1.3Z" />
          </svg>
          <span>Pengaturan</span>
        </button>

        <button
          type="button"
          onClick={onOpenHelpModal}
          className="w-full py-2 px-3 rounded-xl flex items-center gap-3 text-left text-xs font-semibold text-[#c2d8d2] hover:bg-white/10 hover:text-white transition-all cursor-pointer"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 8v4M12 16h.01" />
          </svg>
          <span>Pusat Bantuan</span>
        </button>
      </div>
    </aside>
  );
};

export default ProfileSidebar;
