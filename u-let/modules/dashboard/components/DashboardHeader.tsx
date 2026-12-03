"use client";

import React from "react";
import Link from "next/link";
import { UserProfile } from "../types";
import { NotificationCenterBell } from "@/components/notifications/NotificationCenterBell";
import { getInitials } from "@/lib/client-session";

interface DashboardHeaderProps {
  user: UserProfile;
  onOpenNotifications?: () => void;
  onToggleKycSimulation?: () => void;
}

export const DashboardHeader: React.FC<DashboardHeaderProps> = ({ user }) => {
  const displayName = user?.nama || "Memuat...";
  const initials = user?.nama ? getInitials(user.nama) : "U";
  const avatarUrl = user?.urlFotoProfil || null;

  return (
    <header className="sticky top-0 z-30 h-20 w-full bg-[#f8fbf6]/90 backdrop-blur-md border-b border-[#022f3a]/10 flex items-center justify-between px-6 sm:px-9 transition-all">
      {/* Topbar Left: Title */}
      <div className="flex items-center gap-3">
        <span className="text-xs text-[#819398]">
          <b className="text-[#022f3a] text-sm">Dashboard</b>
        </span>
      </div>

      {/* Topbar Right: Centralized Notification & Profile Chip */}
      <div className="flex items-center gap-3 sm:gap-4">
        <NotificationCenterBell
          userId={user?.id}
          buttonClassName="relative w-10 h-10 rounded-xl bg-white border border-[#dce8de] text-[#42616a] hover:border-[#80c98d] hover:text-[#022f3a] grid place-items-center transition-all shadow-xs cursor-pointer"
        />

        <Link
          href="/profil"
          title="Buka Profil Saya & Pengaturan Akun"
          className="cursor-pointer border border-[#dce8dc] bg-white/90 hover:bg-white hover:border-[#80c98d] rounded-2xl p-1.5 pr-3 sm:pr-4 flex items-center gap-2.5 text-left transition-all shadow-xs group"
        >
          <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#67c18d] to-[#c4eea9] text-[#1d583e] font-black text-xs grid place-items-center flex-shrink-0 shadow-xs overflow-hidden">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-full h-full object-cover"
              />
            ) : (
              initials
            )}
          </span>
          <div className="min-w-0">
            <b className="block text-xs font-bold text-[#022f3a] truncate max-w-[140px] sm:max-w-[180px]">
              {displayName}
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
