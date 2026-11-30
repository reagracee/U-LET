"use client";

import React from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand";
import {
  LayoutDashboard,
  WalletCards,
  PieChart,
  History,
  CalendarClock,
  Newspaper,
  HelpCircle,
  Settings,
  HeadphonesIcon,
  QrCode,
} from "lucide-react";

export function BudgetSidebar() {
  return (
    <aside className="fixed top-0 bottom-0 left-0 hidden w-[238px] flex-col bg-gradient-to-b from-[#073d44] via-[#06484b] to-[#07363e] p-5 pb-4 text-[#d7e9df] shadow-xl md:flex z-20">
      {/* Background radial dots texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.5) 0.7px, transparent 0.7px)",
          backgroundSize: "16px 16px",
        }}
      />

      {/* Brand Logo - Kembali ke Beranda */}
      <div className="relative z-10 mb-6 px-1">
        <Link
          href="/"
          title="Kembali ke Beranda U-LET"
          className="flex items-center justify-center rounded-xl bg-white px-3 py-2 shadow-xs transition hover:opacity-95"
        >
          <BrandLogo variant="default" priority className="h-auto max-h-[38px] w-full object-contain" />
        </Link>
      </div>

      {/* Navigation Group */}
      <nav className="relative z-10 flex flex-col gap-1">
        <Link
          href="/dashboard"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#c2d8d2] transition hover:bg-white/10 hover:text-white"
        >
          <LayoutDashboard className="h-4 w-4" />
          <span>Dashboard</span>
        </Link>

        <Link
          href="/akun-tertaut"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#c2d8d2] transition hover:bg-white/10 hover:text-white"
        >
          <WalletCards className="h-4 w-4" />
          <span>Akun Tertaut</span>
        </Link>

        {/* Smart Budgeting — ACTIVE */}
        <div className="flex w-full items-center gap-3 rounded-xl border-l-4 border-[#7ed957] bg-gradient-to-r from-[#7ed957]/25 to-[#7ed957]/10 px-3 py-2.5 text-left text-xs font-bold text-[#c8f6ad] shadow-xs">
          <PieChart className="h-4 w-4 text-[#7ed957]" />
          <span>Smart Budgeting</span>
        </div>

        <button
          type="button"
          onClick={() => {
            alert("Fitur Riwayat Transaksi lengkap sedang disiapkan.");
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#c2d8d2] transition hover:bg-white/10 hover:text-white"
        >
          <History className="h-4 w-4" />
          <span>Riwayat Transaksi</span>
        </button>

        <button
          type="button"
          onClick={() => {
            alert("Fitur Subscription Reminder sedang disiapkan.");
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#c2d8d2] transition hover:bg-white/10 hover:text-white"
        >
          <CalendarClock className="h-4 w-4" />
          <span>Subscription Reminder</span>
        </button>

        <button
          type="button"
          onClick={() => {
            alert("Fitur News & Insight sedang disiapkan.");
          }}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#c2d8d2] transition hover:bg-white/10 hover:text-white"
        >
          <Newspaper className="h-4 w-4" />
          <span>News & Insight</span>
        </button>

        <Link
          href="/faq"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#c2d8d2] transition hover:bg-white/10 hover:text-white"
        >
          <HelpCircle className="h-4 w-4" />
          <span>FAQ U-LET</span>
        </Link>
      </nav>

      {/* Bottom Part */}
      <div className="relative z-10 mt-auto pt-4">
        {/* Help Card */}
        <div className="mb-4 rounded-xl border border-white/10 bg-white/5 p-3 text-xs">
          <div className="flex items-center gap-2 font-bold text-white">
            <HeadphonesIcon className="h-4 w-4 text-[#7ed957]" />
            <span>Pusat Bantuan</span>
          </div>
          <p className="mt-1 text-[10px] leading-relaxed text-[#a8c6bf]">
            Butuh konsultasi keuangan dan panduan U-LET?
          </p>
        </div>

        <div className="mb-2 px-3 text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#7eb8ab]">
          PREFERENSI
        </div>

        <div className="flex flex-col gap-1">
          <Link
            href="/profil"
            className="flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-semibold text-[#c2d8d2] transition hover:bg-white/10 hover:text-white"
          >
            <Settings className="h-4 w-4" />
            <span>Pengaturan Akun</span>
          </Link>
        </div>
      </div>
    </aside>
  );
}
