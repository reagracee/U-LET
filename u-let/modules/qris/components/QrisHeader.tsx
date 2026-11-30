"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Bell, Sparkles } from "lucide-react";

interface QrisHeaderProps {
  userName?: string;
}

export function QrisHeader({ userName = "Faza Aghniya Nafisah" }: QrisHeaderProps) {
  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-[#dce8e2] bg-[#f8faf7]/90 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
      {/* Kiri: Tombol Back & Breadcrumb */}
      <div className="flex items-center gap-3">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#dce8e2] bg-white px-3 py-1.5 text-xs font-bold text-[#31565c] shadow-xs transition hover:bg-[#edf5e8] active:scale-95"
        >
          <ArrowLeft className="h-3.5 w-3.5 stroke-[2.2]" />
          <span>Dashboard</span>
        </Link>
        <div className="hidden items-center gap-1.5 text-xs text-[#71858a] sm:flex">
          <span className="font-semibold text-[#022f3a]">Scan QRIS</span>
        </div>
      </div>

      {/* Kanan: Badge SNAP & Profil */}
      <div className="flex items-center gap-3">
        <div className="hidden items-center gap-1.5 rounded-full border border-[#cbe5c2] bg-[#edf8e9] px-2.5 py-1 text-[11px] font-bold text-[#23753b] md:inline-flex">
          <Sparkles className="h-3.5 w-3.5 text-[#009339]" />
          <span>SNAP BI Certified</span>
        </div>

        <button
          type="button"
          aria-label="Notifikasi"
          className="relative grid h-8 w-8 place-items-center rounded-xl border border-[#dce8e2] bg-white text-[#42676c] shadow-xs transition hover:bg-[#f2f8f0]"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-[#e75d58]" />
        </button>

        <Link
          href="/profile"
          className="flex items-center gap-2 rounded-xl border border-[#dce8e2] bg-white p-1 pr-2.5 shadow-xs transition hover:bg-[#f2f8f0]"
        >
          <div className="grid h-7 w-7 place-items-center rounded-lg bg-[#009339] text-xs font-black text-white">
            {initials}
          </div>
          <span className="hidden text-xs font-bold text-[#022f3a] md:inline">
            {userName.split(" ")[0]}
          </span>
        </Link>
      </div>
    </header>
  );
}
