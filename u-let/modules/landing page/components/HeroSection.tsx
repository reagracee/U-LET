"use client";

import React from "react";
import { ArrowRight, Check, Calendar, Wallet } from "lucide-react";
import { BrandIcon } from "@/components/brand";

interface HeroSectionProps {
  onActionClick: (action: "daftar" | "masuk") => void;
  isLoggedIn?: boolean;
  userName?: string;
  onGoToDashboard?: () => void;
}

export default function HeroSection({
  onActionClick,
  isLoggedIn = false,
  userName,
  onGoToDashboard,
}: HeroSectionProps) {
  return (
    <section
      id="beranda"
      className="relative min-h-[640px] flex items-center overflow-hidden bg-gradient-to-br from-[#f7fbf4] via-[#edf6e9] to-[#f7fbf5] py-16 sm:py-20 lg:py-24"
    >
      {/* Background radial highlights */}
      <div className="absolute right-[-100px] top-[-200px] w-[600px] h-[600px] rounded-full border border-[#009339]/10 pointer-events-none" />
      <div className="absolute right-[-50px] top-[-150px] w-[500px] h-[500px] rounded-full border border-[#009339]/05 pointer-events-none" />

      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 w-full">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Column: Copy & Dual CTAs */}
          <div className="lg:col-span-7 max-w-[620px] text-center lg:text-left mx-auto lg:mx-0">
            {/* Eyebrow */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#e3f4db] text-[#009339] text-xs font-black tracking-wider uppercase mb-6 shadow-sm">
              <span>✦</span> {isLoggedIn ? "SELAMAT DATANG KEMBALI DI U-LET" : "SATU DOMPET. BANYAK KEMUNGKINAN."}
            </div>

            {/* Headline */}
            {isLoggedIn ? (
              <h1 className="font-['Raleway'] font-black text-4xl sm:text-5xl lg:text-[54px] leading-[1.08] tracking-tight text-[#022f3a] mb-5">
                Halo, {userName?.split(" ")[0] || "Pengguna"}! <br />
                <span className="text-[#009339]">Dompetmu siap digunakan.</span>
              </h1>
            ) : (
              <h1 className="font-['Raleway'] font-black text-4xl sm:text-5xl lg:text-[58px] leading-[1.08] tracking-tight text-[#022f3a] mb-5">
                Semua saldomu, <br />
                <span className="text-[#009339]">satu kendali.</span>
              </h1>
            )}

            {/* Sub-headline */}
            <p className="text-base sm:text-lg text-[#526b70] leading-relaxed mb-8 max-w-[540px] mx-auto lg:mx-0">
              {isLoggedIn
                ? "Akun Anda aktif dan terhubung. Pantau posisi saldo terpadu, lakukan transfer multi-wallet, dan kelola anggaran keuangan Anda sekarang."
                : "Satukan pandangan atas berbagai e-wallet dan rekening. Lihat posisi dana dalam satu tempat, atur sumber pembayaran, dan lebih siap menghadapi tagihan berulang."}
            </p>

            {/* Call to Action Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 mb-9">
              {isLoggedIn ? (
                <button
                  onClick={onGoToDashboard}
                  className="px-7 py-3.5 rounded-xl bg-[#7ed957] text-[#022f3a] text-sm sm:text-base font-extrabold hover:bg-[#6ecb47] hover:shadow-xl hover:shadow-[#7ed957]/30 transition-all flex items-center gap-2.5 cursor-pointer shadow-md active:scale-95"
                >
                  <span>Kembali ke U-LET</span>
                  <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                </button>
              ) : (
                <>
                  <button
                    onClick={() => onActionClick("daftar")}
                    className="px-6 py-3.5 rounded-xl bg-[#7ed957] text-[#022f3a] text-sm sm:text-base font-extrabold hover:bg-[#6ecb47] hover:shadow-xl hover:shadow-[#7ed957]/30 transition-all flex items-center gap-2 cursor-pointer shadow-md active:scale-95"
                  >
                    <span>Mulai gratis</span>
                    <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                  </button>
                  <button
                    onClick={() => onActionClick("masuk")}
                    className="px-6 py-3.5 rounded-xl border border-[#cdded1] bg-white text-[#022f3a] text-sm sm:text-base font-bold hover:bg-[#f8fcf5] hover:border-[#009339] transition-all cursor-pointer shadow-sm active:scale-95"
                  >
                    Sudah punya akun?
                  </button>
                </>
              )}
            </div>

            {/* Proof Badges */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 sm:gap-6 text-xs sm:text-sm font-bold text-[#60787a]">
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#dff2d7] text-[#1d783f] flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
                <span>Ringkasan saldo terpadu</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#dff2d7] text-[#1d783f] flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
                <span>Kendali sumber dana</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-[#dff2d7] text-[#1d783f] flex items-center justify-center">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </span>
                <span>Pengingat langganan</span>
              </div>
            </div>
          </div>

          {/* Right Column: Visual Mockup Cards */}
          <div className="lg:col-span-5 relative h-[440px] sm:h-[490px] flex items-center justify-center">
            {/* Ambient orbits */}
            <div className="absolute w-[340px] sm:w-[400px] h-[340px] sm:h-[400px] rounded-full border border-[#009339]/15 animate-spin-slow pointer-events-none" />
            <div className="absolute w-[440px] sm:w-[480px] h-[440px] sm:h-[480px] rounded-full border border-dashed border-[#009339]/20 pointer-events-none" />

            {/* Organic gradient blob */}
            <div className="absolute w-[280px] sm:w-[320px] h-[280px] sm:h-[320px] rounded-[48%_52%_58%_42%/39%_39%_61%_61%] bg-gradient-to-br from-[#9ae76d] to-[#42bd70] shadow-2xl shadow-[#1a8e47]/25 rotate-12 -z-0" />

            {/* Wallet Card */}
            <div className="absolute left-[-5%] sm:left-[-2%] top-[8%] w-[250px] sm:w-[275px] bg-white/95 backdrop-blur-md border border-white/80 rounded-2xl p-4 sm:p-5 shadow-xl shadow-[#022f3a]/15 -rotate-6 z-10 transition-transform hover:rotate-0 hover:scale-105 duration-300">
              <span className="text-[10px] font-bold text-[#829496] tracking-wider uppercase block">
                YOUR MONEY, IN ONE VIEW
              </span>
              <h3 className="font-['Raleway'] font-extrabold text-base sm:text-lg text-[#022f3a] my-2">
                Berbagai akun, satu tampilan
              </h3>
              <div className="flex gap-1.5 my-2.5">
                <span className="flex-1 text-center bg-[#eff7eb] text-[#47736a] text-[9px] font-black py-1.5 rounded-lg">
                  GoPay
                </span>
                <span className="flex-1 text-center bg-[#eff7eb] text-[#47736a] text-[9px] font-black py-1.5 rounded-lg">
                  OVO
                </span>
                <span className="flex-1 text-center bg-[#eff7eb] text-[#47736a] text-[9px] font-black py-1.5 rounded-lg">
                  DANA
                </span>
                <span className="flex-1 text-center bg-[#eff7eb] text-[#47736a] text-[9px] font-black py-1.5 rounded-lg">
                  Bank
                </span>
              </div>
              <div className="text-[10px] text-[#829496] font-bold mt-2">TOTAL SALDO TERPANTAU</div>
              <div className="font-['Raleway'] font-black text-2xl text-[#022f3a]">
                Rp 1.450.000
              </div>
              <small className="text-[10px] text-[#829294]">Ilustrasi tampilan agregasi</small>
            </div>

            {/* Due Card */}
            <div className="absolute right-[-4%] sm:right-[-2%] top-[6%] w-[165px] sm:w-[185px] bg-white/95 backdrop-blur-md border border-white/80 rounded-2xl p-3.5 sm:p-4 shadow-xl shadow-[#022f3a]/15 rotate-6 z-10 transition-transform hover:rotate-0 hover:scale-105 duration-300">
              <div className="flex items-center gap-2 text-xs font-extrabold text-[#022f3a]">
                <div className="w-7 h-7 rounded-lg bg-[#e4f4dc] text-[#28794a] flex items-center justify-center">
                  <Calendar className="w-4 h-4" />
                </div>
                <span>Tagihan dekat</span>
              </div>
              <strong className="block font-['Raleway'] font-extrabold text-lg text-[#022f3a] mt-2">
                3 langganan
              </strong>
              <small className="text-[10px] text-[#839496]">Jangan sampai terlewat</small>
            </div>

            {/* Central Badge with Official U-LET Brand Icon */}
            <div className="absolute left-[45%] top-[42%] w-[70px] sm:w-[78px] h-[70px] sm:h-[78px] rounded-2xl bg-white border-[5px] border-[#7ed957] flex items-center justify-center -rotate-6 shadow-2xl shadow-[#022f3a]/25 z-20 overflow-hidden hover:rotate-0 transition-transform duration-300 p-1.5">
              <BrandIcon size={64} priority alt="U-LET Brand Icon" />
            </div>

            {/* Total Card */}
            <div className="absolute right-[-2%] sm:right-[2%] bottom-[6%] w-[270px] sm:w-[300px] bg-gradient-to-r from-[#063941] via-[#075453] to-[#0a7058] text-white rounded-2xl p-4 sm:p-5 shadow-2xl shadow-[#022f3a]/25 rotate-3 z-10 transition-transform hover:rotate-0 hover:scale-105 duration-300">
              <small className="text-[10px] font-extrabold text-[#b9d8cd] tracking-wider uppercase block">
                POSISI DANA TERPADU
              </small>
              <strong className="block font-['Raleway'] font-black text-2xl sm:text-3xl my-2">
                Rp 1.450.000
              </strong>
              <div className="h-2 rounded-full bg-white/20 overflow-hidden my-2">
                <div className="w-[74%] h-full bg-[#7ed957] rounded-full" />
              </div>
              <div className="flex justify-between text-[10px] text-[#b9d8cd] font-semibold mt-1">
                <span>4 sumber dana</span>
                <span>Terpantau bersama</span>
              </div>
            </div>

            {/* Decorative sparks */}
            <span className="absolute left-[10%] bottom-[12%] text-2xl text-[#009339] pointer-events-none">
              ✳
            </span>
            <span className="absolute right-[12%] bottom-[40%] text-3xl text-[#428696] pointer-events-none">
              ✦
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
