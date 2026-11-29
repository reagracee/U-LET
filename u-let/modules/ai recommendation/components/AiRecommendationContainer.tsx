"use client";

import React, { useState } from "react";
import Link from "next/link";
import { QrisRecommendationModal } from "./QrisRecommendationModal";

export const AiRecommendationContainer: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(true);
  const [billAmount, setBillAmount] = useState<number>(50000);
  const [merchantName, setMerchantName] = useState<string>("Kedai Kopi Pagi");
  const [merchantLocation, setMerchantLocation] = useState<string>("Jakarta Selatan");

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#eff6ed] via-[#f5f9f2] to-[#e8f2e5] text-[#022f3a] font-sans pb-24">
      {/* Top Navigation */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-[#dce8de] px-4 sm:px-8 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-xl border border-[#dce8de] bg-white hover:bg-[#f2faf0] text-xs font-bold text-[#022f3a] transition-all"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="m15 18-6-6 6-6" />
            </svg>
            <span>Kembali ke Dashboard</span>
          </Link>

          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#009339] animate-pulse" />
            <span className="text-xs font-bold text-[#009339] font-display uppercase tracking-wider">
              Smart AI Engine Active
            </span>
          </div>
        </div>
      </header>

      {/* Main Page Content */}
      <main className="max-w-4xl mx-auto px-4 py-8 space-y-6">
        <div className="text-center space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#e1f5d8] text-[#1e783a] text-xs font-extrabold uppercase tracking-widest border border-[#b5e6a2]">
            ✦ Smart AI Recommendation
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display text-[#022f3a]">
            Pembayaran QRIS Multidana Otomatis
          </h1>
          <p className="text-sm text-[#71858a] max-w-xl mx-auto">
            Sistem cerdas U-LET menganalisis promo aktif dan ketersediaan likuiditas seluruh dompet Anda untuk memberikan alokasi pembayaran yang paling hemat.
          </p>
        </div>

        {/* Scanner Simulation Card */}
        <div className="p-6 rounded-3xl bg-white border border-[#dce8de] shadow-lg space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-4 border-b border-[#edf2ed]">
            <div>
              <strong className="block font-display font-bold text-base text-[#022f3a]">
                Simulasi Tagihan Merchant QRIS
              </strong>
              <p className="text-xs text-[#71858a]">
                Sesuaikan nominal untuk menguji efisiensi diskon atau auto-split multidana.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#71858a]">Nominal:</span>
              <div className="flex items-center border border-[#dce8de] rounded-xl px-3 py-1.5 bg-[#fbfdf9]">
                <span className="text-xs text-[#71858a] mr-1">Rp</span>
                <input
                  type="number"
                  value={billAmount}
                  onChange={(e) => setBillAmount(Math.max(1000, Number(e.target.value) || 0))}
                  className="w-24 text-xs font-bold font-mono outline-none text-right text-[#022f3a]"
                />
              </div>
            </div>
          </div>

          {/* Preset Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#71858a]">Pilihan Cepat:</span>
            {[30000, 50000, 75000, 100000, 150000, 250000].map((nominal) => (
              <button
                key={nominal}
                type="button"
                onClick={() => setBillAmount(nominal)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  billAmount === nominal
                    ? "bg-[#063c43] text-white shadow-xs"
                    : "bg-[#edf5e8] text-[#022f3a] hover:bg-[#dcefd4]"
                }`}
              >
                Rp{nominal.toLocaleString("id-ID")}
              </button>
            ))}
          </div>

          {/* Trigger Button */}
          <div className="pt-2 text-center">
            <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              className="py-3.5 px-8 rounded-2xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] font-display font-extrabold text-sm shadow-xl shadow-[#7ed957]/30 transition-all cursor-pointer inline-flex items-center gap-2"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h3v3h-3zM19 14h2v2h-2zM19 19h2v2h-2zM14 19h2v2h-2z" />
              </svg>
              <span>Buka Modal Smart Recommendation</span>
            </button>
          </div>
        </div>
      </main>

      {/* QRIS Recommendation Modal (WF 11 & MU 11) */}
      <QrisRecommendationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        defaultBill={billAmount}
        merchantName={merchantName}
        merchantLocation={merchantLocation}
      />
    </div>
  );
};
