"use client";

import React from "react";
import Link from "next/link";
import { NotificationCenterBell } from "@/components/notifications/NotificationCenterBell";
import { getInitials, useClientSession } from "@/lib/client-session";

interface AkunTertautHeaderProps {
  user?: {
    id?: string;
    nama?: string | null;
    email?: string | null;
    statusKyc?: boolean;
    urlFotoProfil?: string | null;
  } | null;
  onNotificationClick?: () => void;
  onProfileClick?: () => void;
}

export const AkunTertautHeader: React.FC<AkunTertautHeaderProps> = ({
  user,
}) => {
  const session = useClientSession();
  const resolvedName = user?.nama || session?.nama || "";
  const displayName = resolvedName || "Memuat...";
  const avatarUrl = user?.urlFotoProfil || session?.urlFotoProfil || null;
  const resolvedUserId = user?.id || session?.userId || undefined;
  const initials = getInitials(resolvedName);

  return (
    <header className="h-[81px] flex items-center justify-between border-b border-[#022f3a]/[0.08] mb-6 px-4 sm:px-8 bg-transparent">
      {/* Sisi Kiri: Tombol Dashboard shortcut dengan ikon panah kembali (WF 7) */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="border border-[#d8e5da] bg-white hover:border-[#93cb83] hover:bg-[#f7fcf3] rounded-xl text-[#41636a] hover:text-[#022f3a] py-2 px-3.5 text-xs font-bold inline-flex items-center gap-2 shadow-sm transition-all"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m15 18-6-6 6-6" />
          </svg>
          <span>Dashboard</span>
        </Link>
      </div>

      {/* Sisi Kanan: Notifikasi Terpusat dan Profile Chip (WF 7) */}
      <div className="flex items-center gap-2.5">
        <NotificationCenterBell userId={resolvedUserId} />

        <Link
          href="/profil"
          className="border border-[#dce8dc] bg-white/80 hover:bg-white rounded-2xl py-1.5 px-3 flex items-center gap-2.5 text-[#022f3a] text-left shadow-sm transition-all"
        >
          <div className="w-[34px] h-[34px] rounded-xl overflow-hidden bg-gradient-to-br from-[#8be163] to-[#1d9661] text-[#073b43] font-black text-xs flex items-center justify-center">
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
          </div>
          <div className="hidden sm:block">
            <b className="block font-heading font-bold text-xs leading-none">{displayName}</b>
            <small className="block text-[10px] mt-0.5 font-medium">
              {user?.statusKyc ? (
                <span className="text-[#009339] font-bold">Akun terverifikasi</span>
              ) : (
                <span className="text-[#c08608] font-bold">Akun belum terverifikasi</span>
              )}
            </small>
          </div>
          <svg className="w-3.5 h-3.5 text-[#819294] ml-0.5 hidden sm:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="m6 9 6 6 6-6" />
          </svg>
        </Link>
      </div>
    </header>
  );
};
