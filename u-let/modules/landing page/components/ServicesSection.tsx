"use client";

import React from "react";
import { Check, Wallet, Bell, TrendingUp } from "lucide-react";
import { ServiceFeature } from "../types";

interface ServicesSectionProps {
  onActionClick: (action: "daftar" | "masuk") => void;
  isLoggedIn?: boolean;
  onGoToDashboard?: () => void;
}

const SERVICES: ServiceFeature[] = [
  {
    id: "service-1",
    tag: "FITUR 01",
    title: "Multi-Wallet Payment",
    description:
      "Rancangan pembayaran yang memungkinkan penggabungan saldo dari dua atau lebih sumber dana untuk menyelesaikan satu transaksi.",
    iconName: "wallet",
    bullets: [
      "Opsi memadukan saldo e-wallet dan rekening bank",
      "Perhitungan alokasi nominal per sumber secara transparan",
      "Konfirmasi manual sebelum setiap instruksi transaksi",
    ],
    ctaLabel: "Coba Sekarang",
  },
  {
    id: "service-2",
    tag: "FITUR 02",
    title: "Subscription Reminder",
    description:
      "Konsolidasi catatan langganan digital agar pengguna memperoleh pengingat sebelum penagihan berulang terjadi.",
    iconName: "bell",
    bullets: [
      "Pilihan jadwal notifikasi fleksibel (H-7, H-3, H-1)",
      "Informasi nominal, tanggal tagihan, dan sumber dana",
      "Bantuan evaluasi sebelum perpanjangan otomatis",
    ],
    ctaLabel: "Coba Sekarang",
  },
  {
    id: "service-3",
    tag: "FITUR 03",
    title: "Smart Budgeting",
    description:
      "Tampilan agregasi posisi dana dan ringkasan pengeluaran lintas sumber dalam satu antarmuka yang mudah dipahami.",
    iconName: "trending-up",
    bullets: [
      "Pemantauan total likuiditas dan saldo per akun",
      "Urutan prioritas dan batas pemakaian sumber dana",
      "Pencatatan saldo cadangan yang tidak boleh dipakai",
    ],
    ctaLabel: "Coba Sekarang",
  },
];

export default function ServicesSection({
  onActionClick,
  isLoggedIn = false,
  onGoToDashboard,
}: ServicesSectionProps) {
  const renderIcon = (name: string) => {
    switch (name) {
      case "wallet":
        return <Wallet className="w-7 h-7 text-[#187844]" />;
      case "bell":
        return <Bell className="w-7 h-7 text-[#286d78]" />;
      case "trending-up":
        return <TrendingUp className="w-7 h-7 text-[#287849]" />;
      default:
        return <Wallet className="w-7 h-7 text-[#187844]" />;
    }
  };

  const getIconBg = (idx: number) => {
    switch (idx) {
      case 0:
        return "from-[#e0f3d8] to-[#c8eeb9]";
      case 1:
        return "from-[#e0f0f1] to-[#c5e2e5]";
      case 2:
        return "from-[#e5f2dc] to-[#bfe7ad]";
      default:
        return "from-[#e0f3d8] to-[#c8eeb9]";
    }
  };

  return (
    <section
      id="layanan"
      className="py-20 sm:py-24 bg-gradient-to-br from-[#edf6e9] via-[#f8fbf6] to-[#eaf3e6]"
    >
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
        {/* Section Heading */}
        <div className="text-center max-w-[760px] mx-auto mb-12 sm:mb-14">
          <span className="text-xs font-black tracking-widest text-[#009339] uppercase">
            FITUR UNGGULAN
          </span>
          <h2 className="font-['Raleway'] font-extrabold text-3xl sm:text-4xl text-[#022f3a] tracking-tight mt-2.5">
            Solusi untuk Masalah Nyata Pengguna
          </h2>
        </div>

        {/* 3 Service Cards (WF 1_Landing Page: Layanan 1, Layanan 2, Layanan 3, button "Coba Sekarang") */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {SERVICES.map((s, idx) => (
            <article
              key={s.id}
              className="relative overflow-hidden bg-white border border-[#dfeadf] rounded-2xl p-7 shadow-sm hover:shadow-xl hover:-translate-y-1.5 transition-all flex flex-col"
            >
              {/* Decorative top-right circle */}
              <div className="absolute right-[-45px] top-[-50px] w-36 h-36 rounded-full bg-[#7ed957]/10 pointer-events-none" />

              {/* Icon */}
              <div
                className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${getIconBg(
                  idx
                )} flex items-center justify-center mb-6 shadow-sm`}
              >
                {renderIcon(s.iconName)}
              </div>

              {/* Tag & Title */}
              <span className="text-[10px] font-black tracking-wider text-[#009339] uppercase block mb-1">
                {s.tag}
              </span>
              <h3 className="font-['Raleway'] font-extrabold text-xl sm:text-2xl text-[#022f3a] tracking-tight mb-3">
                {s.title}
              </h3>

              {/* Description */}
              <p className="text-xs sm:text-sm text-[#687f82] leading-relaxed mb-5">
                {s.description}
              </p>

              {/* Bullets */}
              <ul className="space-y-2.5 mb-8">
                {s.bullets.map((b, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2.5 text-xs text-[#567075] leading-snug">
                    <Check className="w-4 h-4 text-[#009339] stroke-[2.5] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              {/* Button: "Coba sekarang", leads to Dashboard if logged in, or Daftar if not */}
              <button
                type="button"
                onClick={() => (isLoggedIn && onGoToDashboard ? onGoToDashboard() : onActionClick("daftar"))}
                className="mt-auto w-full py-3 rounded-xl bg-[#7ed957] text-[#022f3a] text-xs sm:text-sm font-extrabold hover:bg-[#6ecb47] hover:shadow-md transition-all cursor-pointer active:scale-95"
              >
                {isLoggedIn ? "Buka di Dashboard" : s.ctaLabel}
              </button>
            </article>
          ))}
        </div>

        {/* Footnote */}
        <p className="text-xs text-[#71878a] text-center max-w-[900px] mx-auto mt-8 leading-relaxed">
          Seluruh fitur dalam tahap konsep dan perancangan antarmuka. Implementasi nyata bergantung
          pada integrasi resmi mitra, kesiapan API, dan kepatuhan terhadap regulasi.
        </p>
      </div>
    </section>
  );
}
