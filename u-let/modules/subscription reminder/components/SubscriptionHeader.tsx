"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown } from "lucide-react";
import {
  NotificationCenterBell,
  UnifiedNotificationItem,
} from "@/components/notifications/NotificationCenterBell";
import { getInitials, useClientSession } from "@/lib/client-session";
import { SubscriptionHeaderUser } from "../types";

interface SubscriptionHeaderProps {
  user?: SubscriptionHeaderUser | null;
  hasNotifications?: boolean;
  isNotificationOpen?: boolean;
  onToggleNotification?: () => void;
  onSelectNotification?: (item: UnifiedNotificationItem) => boolean | void;
}

export function SubscriptionHeader({
  user,
  onSelectNotification,
}: SubscriptionHeaderProps) {
  const session = useClientSession();
  const resolvedName = user?.nama || session?.nama || "";
  const displayName = resolvedName || "Memuat...";
  const statusKyc = user ? Boolean(user.statusKyc) : Boolean(session?.statusKyc);
  const avatarUrl = user?.urlFotoProfil || session?.urlFotoProfil || null;
  const resolvedUserId = user?.id || session?.userId || undefined;
  const initials = getInitials(resolvedName);

  return (
    <header className="sticky top-0 z-30 flex h-[81px] items-center justify-between border-b border-[#022f3a]/10 bg-[#f2f7ef]/95 px-4 backdrop-blur-md sm:px-8">
      {/* Kiri: Tombol kembali ke Dashboard */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 rounded-xl border border-[#d8e5da] bg-white px-3.5 py-2 text-xs font-bold text-[#41636a] shadow-xs transition hover:border-[#93cb83] hover:bg-[#f7fcf3] hover:text-[#022f3a] active:scale-95"
        >
          <ArrowLeft className="h-4 w-4 stroke-[2.2]" />
          <span>Dashboard</span>
        </Link>
      </div>

      {/* Kanan: Notifikasi Terpusat + Profile Chip */}
      <div className="flex items-center gap-2.5 sm:gap-3">
        <NotificationCenterBell
          userId={resolvedUserId}
          onSelectNotification={onSelectNotification}
        />

        <Link
          href="/profil"
          title="Buka Profil Saya & Pengaturan Akun"
          className="group flex items-center gap-2.5 rounded-2xl border border-[#dce8dc] bg-white/95 p-1.5 pr-3 shadow-xs transition hover:border-[#80c98d] hover:bg-white sm:pr-4"
        >
          <div className="grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-xl bg-gradient-to-tr from-[#67c18d] to-[#c4eea9] text-xs font-black text-[#1d583e] shadow-xs">
            {avatarUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarUrl}
                alt={displayName}
                className="h-full w-full object-cover"
              />
            ) : (
              initials
            )}
          </div>
          <div className="min-w-0 text-left">
            <b className="block max-w-[150px] truncate text-xs font-bold leading-tight text-[#022f3a] sm:max-w-[200px]">
              {displayName}
            </b>
            <small className="mt-0.5 block text-[10px] leading-none">
              {statusKyc ? (
                <span className="inline-flex items-center gap-1 font-bold text-[#009339]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#009339]" />
                  Akun terverifikasi
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 font-bold text-[#c08608]">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#f5c85b]" />
                  Akun belum terverifikasi
                </span>
              )}
            </small>
          </div>
          <ChevronDown className="ml-0.5 hidden h-3.5 w-3.5 text-[#819294] transition group-hover:text-[#022f3a] sm:block" />
        </Link>
      </div>
    </header>
  );
}
