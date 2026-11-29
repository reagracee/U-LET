"use client";

import React from "react";
import Link from "next/link";
import { UserProfile } from "../types";

interface DashboardHeaderProps {
  user: UserProfile;
  onOpenNotifications: () => void;
  onToggleKycSimulation: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({
  user,
  onOpenNotifications,
  onToggleKycSimulation,
}) => {
  // Ambil inisial nama
  const initials = user.nama
    ? user.nama
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "FA";

  return (
    <header className="sticky top-0 z-30 h-20 w-full bg-[#f8fbf6]/90 backdrop-blur-md border-b border-[#022f3a]/10 flex items-center justify-between px-6 sm:px-9 transition-all">
      {/* Topbar Left: Breadcrumb */}
      <div className="flex items-center gap-3">
        <span className="text-xs text-[#819398]">
          Workspace &nbsp;/&nbsp; <b className="text-[#022f3a]">Dashboard</b>
        </span>
      </div>

      {/* Topbar Right: Notification & Profile Chip */}
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Tombol Notifikasi */}
        <button
          type="button"
          onClick={onOpenNotifications}
          aria-label="Notifikasi"
          className="relative w-10 h-10 rounded-xl bg-white border border-[#dce8de] text-[#42616a] hover:border-[#80c98d] hover:text-[#022f3a] grid place-items-center transition-all shadow-xs"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
            <path d="M10 21h4" />
          </svg>
          {/* Notification dot */}
          <span className="absolute top-2 right-2.5 w-2 h-2 rounded-full bg-[#e75d58] border-2 border-white" />
        </button>

        {/* User Profile Chip (AC-01) */}
        <Link
          href="/profil"
          title="Buka Profil Saya & Pengaturan Akun"
          className="cursor-pointer border border-[#dce8dc] bg-white/90 hover:bg-white hover:border-[#80c98d] rounded-2xl p-1.5 pr-3 sm:pr-4 flex items-center gap-2.5 text-left transition-all shadow-xs group"
        >
          <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#67c18d] to-[#c4eea9] text-[#1d583e] font-black text-xs grid place-items-center flex-shrink-0 shadow-xs">
            {initials}
          </span>
          <div className="min-w-0">
            <b className="block text-xs font-bold text-[#022f3a] truncate max-w-[140px] sm:max-w-[180px]">
              {user.nama}
            </b>
            <small className="block text-[10px] text-[#819294] mt-0.5">
              {user.statusKyc ? (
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
          </div>
          <svg
            className="w-4 h-4 text-[#819294] group-hover:text-[#022f3a] transition-transform ml-1 hidden sm:block"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </Link>
      </div>
    </header>
  );
};

export default DashboardHeader;
