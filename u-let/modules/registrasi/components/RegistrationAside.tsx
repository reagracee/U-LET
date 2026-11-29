"use client";

import React from "react";
import { BrandLogo } from "@/components/brand";
import { ShieldCheck, Wallet, BellRing, Lock } from "lucide-react";

export default function RegistrationAside() {
  return (
    <aside className="relative flex flex-col justify-between overflow-hidden bg-gradient-to-br from-[#063a42] via-[#07534c] to-[#087050] p-8 sm:p-12 text-white">
      {/* Ambient background decoration */}
      <div className="absolute right-[-140px] bottom-[-140px] w-[460px] h-[460px] rounded-full border border-white/15 pointer-events-none shadow-[0_0_0_32px_rgba(255,255,255,0.035),0_0_0_64px_rgba(255,255,255,0.02)]" />
      <div className="absolute left-[-100px] top-[30%] w-[250px] h-[250px] rounded-full bg-[#7ed957]/15 blur-3xl pointer-events-none" />

      {/* Top: Brand Logo & Heading */}
      <div className="relative z-10">
        <div className="mb-10 sm:mb-14">
          <BrandLogo variant="on-dark" width={150} height={50} priority alt="U-LET Logo" />
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-[#7ed957] text-[10px] font-black tracking-widest uppercase mb-4 backdrop-blur-sm border border-white/10">
          <span>✦</span> SATU DOMPET. BANYAK KEMUNGKINAN.
        </div>

        <h2 className="font-['Raleway'] font-black text-2xl sm:text-3xl lg:text-4xl leading-tight text-white mb-4">
          Kelola berbagai saldo <br className="hidden sm:inline" />
          <span className="text-[#7ed957]">dalam satu tempat.</span>
        </h2>

        <p className="text-xs sm:text-sm text-[#c1ddd2] leading-relaxed max-w-[360px] mb-8">
          Pantau saldo terpadu, kendalikan sumber pembayaran transaksi, dan dapatkan pengingat
          langganan digital secara otomatis.
        </p>

        {/* Benefits list */}
        <div className="space-y-4">
          <div className="flex items-center gap-3 text-xs sm:text-sm text-[#d5e9df]">
            <div className="w-8 h-8 rounded-xl bg-[#7ed957]/20 text-[#bdf396] flex items-center justify-center shrink-0 border border-[#7ed957]/30">
              <Wallet className="w-4 h-4" />
            </div>
            <span>Agregasi e-wallet &amp; mutasi multi-sumber</span>
          </div>

          <div className="flex items-center gap-3 text-xs sm:text-sm text-[#d5e9df]">
            <div className="w-8 h-8 rounded-xl bg-[#7ed957]/20 text-[#bdf396] flex items-center justify-center shrink-0 border border-[#7ed957]/30">
              <Lock className="w-4 h-4" />
            </div>
            <span>Otorisasi aman 6-digit PIN &amp; OTP</span>
          </div>

          <div className="flex items-center gap-3 text-xs sm:text-sm text-[#d5e9df]">
            <div className="w-8 h-8 rounded-xl bg-[#7ed957]/20 text-[#bdf396] flex items-center justify-center shrink-0 border border-[#7ed957]/30">
              <BellRing className="w-4 h-4" />
            </div>
            <span>Pengingat tagihan berulang &amp; langganan</span>
          </div>
        </div>
      </div>

      {/* Bottom: Trust & Compliance footer */}
      <div className="relative z-10 pt-10 mt-10 border-t border-white/15 flex items-center gap-2.5 text-[10px] text-[#9ac5b8]">
        <ShieldCheck className="w-4 h-4 text-[#7ed957] shrink-0" />
        <span>Enkripsi kata sandi bcrypt · Standar keamanan Fintech terverifikasi</span>
      </div>
    </aside>
  );
}
