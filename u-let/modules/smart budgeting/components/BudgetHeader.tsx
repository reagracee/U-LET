"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Bell, ChevronDown } from "lucide-react";

interface BudgetHeaderProps {
  notificationCount: number;
  onToggleNotification: () => void;
  userName?: string;
}

export function BudgetHeader({
  notificationCount,
  onToggleNotification,
  userName = "Faza Aghniya Nafisah",
}: BudgetHeaderProps) {
  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#dce8e2] bg-[#f8faf7]/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Sisi Kiri: Shortcut Dashboard & Breadcrumb */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce8e2] bg-white px-3 py-1.5 text-xs font-bold text-[#31565c] shadow-xs transition hover:bg-[#edf5e8] active:scale-95"
        >
          <ArrowLeft className="h-3.5 w-3.5 stroke-[2.2]" />
          <span>Dashboard</span>
        </Link>
        <div className="hidden items-center gap-1.5 text-xs text-[#71858a] sm:flex">
          <span className="font-semibold text-[#022f3a]">Smart Budgeting</span>
        </div>
      </div>

      {/* Sisi Kanan: Notifikasi & Profil */}
      <div className="flex items-center gap-3">
        {/* Notifikasi Lonceng */}
        <button
          type="button"
          onClick={onToggleNotification}
          aria-label="Lihat Notifikasi Anggaran"
          className="relative grid h-8 w-8 place-items-center rounded-xl border border-[#dce8e2] bg-white text-[#42676c] shadow-xs transition hover:bg-[#f2f8f0] active:scale-95"
        >
          <Bell className="h-4 w-4" />
          {notificationCount > 0 && (
            <span className="absolute -top-1 -right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#e75d58] px-1 text-[9px] font-black text-white shadow-xs">
              {notificationCount}
            </span>
          )}
        </button>

        {/* Profil Chip */}
        <Link
          href="/profil"
          className="flex items-center gap-2 rounded-xl border border-[#dce8e2] bg-white p-1 pr-2.5 shadow-xs transition hover:bg-[#f2f8f0]"
        >
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-[#009339] text-xs font-black text-white">
            {initials}
          </div>
          <div className="hidden text-left sm:block">
            <span className="block text-xs font-bold text-[#022f3a]">
              {userName.split(" ")[0]}
            </span>
            <span className="block text-[9px] font-semibold text-[#009339]">
              Verified
            </span>
          </div>
          <ChevronDown className="hidden h-3 w-3 text-[#71858a] sm:block" />
        </Link>
      </div>
    </header>
  );
}
