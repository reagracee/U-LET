"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { BrandLogo } from "@/components/brand";
import { readClientSession } from "@/lib/client-session";
import {
  LayoutDashboard,
  WalletCards,
  PieChart,
  History,
  CalendarClock,
  Newspaper,
  HelpCircle,
  Settings,
} from "lucide-react";

export function QrisSidebar() {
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
    <aside className="fixed top-0 bottom-0 left-0 z-20 hidden w-[238px] flex-col bg-gradient-to-b from-[#073d44] via-[#06484b] to-[#07363e] p-5 pb-4 text-[#d7e9df] shadow-xl md:flex">
      {/* Background radial dots texture */}
      <div
        className="pointer-events-none absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "radial-gradient(rgba(255,255,255,0.5) 0.7px, transparent 0.7px)",
          backgroundSize: "16px 16px",
        }}
      />

      {/* Brand Logo - Kembali ke Landing Page */}
      <div className="relative z-10 mb-6 px-1">
        <Link
          href="/"
          title="Kembali ke Beranda U-LET"
          className="flex items-center justify-center rounded-xl bg-white px-3 py-2 shadow-[0_6px_18px_rgba(0,0,0,0.08)] transition hover:opacity-95"
        >
          <BrandLogo
            variant="default"
            priority
            className="h-auto max-h-[38px] w-full object-contain"
          />
        </Link>
      </div>

      {/* Navigation Group (Tanpa highlight aktif saat overlay QRIS, tanpa QRIS Smart Pay) */}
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

        <Link
          href="/smart-budgeting"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#c2d8d2] transition hover:bg-white/10 hover:text-white"
        >
          <PieChart className="h-4 w-4" />
          <span>Smart Budgeting</span>
        </Link>

        <Link
          href="/dashboard?view=transactions"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#c2d8d2] transition hover:bg-white/10 hover:text-white"
        >
          <History className="h-4 w-4" />
          <span>Riwayat Transaksi</span>
        </Link>

        <Link
          href="/subscription-reminder"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#c2d8d2] transition hover:bg-white/10 hover:text-white"
        >
          <CalendarClock className="h-4 w-4 shrink-0" />
          <span className="truncate">Subscription Reminder</span>
          {subCount > 0 && (
            <span className="ml-auto rounded-full bg-[#7ed957] px-1.5 py-0.5 text-[9px] font-extrabold text-[#022f3a]">
              {subCount}
            </span>
          )}
        </Link>

        <Link
          href="/dashboard?view=news"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#c2d8d2] transition hover:bg-white/10 hover:text-white"
        >
          <Newspaper className="h-4 w-4" />
          <span>News &amp; Insight</span>
        </Link>

        <Link
          href="/faq"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-xs font-semibold text-[#c2d8d2] transition hover:bg-white/10 hover:text-white"
        >
          <HelpCircle className="h-4 w-4" />
          <span>FAQ</span>
        </Link>
      </nav>

      {/* Bottom Part */}
      <div className="relative z-10 mt-auto pt-4">
        <div className="mb-3 rounded-2xl border border-white/10 bg-white/5 p-3.5 text-left">
          <strong className="mb-1 block text-xs text-white">
            Butuh bantuan?
          </strong>
          <p className="mb-2.5 text-[10px] leading-relaxed text-[#a9c7bf]">
            Temukan jawaban dan panduan penggunaan U-LET.
          </p>
          <Link
            href="/faq"
            className="block w-full rounded-lg bg-[#7ed957]/15 px-2.5 py-1.5 text-center text-[10px] font-bold text-[#cbf6b2] transition hover:bg-[#7ed957]/25"
          >
            Buka pusat bantuan ↗
          </Link>
        </div>

        <div className="mb-1.5 px-3 text-[9px] font-extrabold uppercase tracking-[0.15em] text-[#7eb8ab]">
          PREFERENSI
        </div>

        <Link
          href="/profil"
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-left text-xs font-semibold text-[#c2d8d2] transition hover:bg-white/10 hover:text-white"
        >
          <Settings className="h-4 w-4" />
          <span>Pengaturan &amp; Profil</span>
        </Link>
      </div>
    </aside>
  );
}
