"use client";

import React from "react";
import { BrandLogo } from "@/components/brand";

export const LoginAside: React.FC = () => {
  return (
    <aside className="auth-aside hidden md:flex flex-col justify-between p-9 md:p-10 relative overflow-hidden bg-gradient-to-br from-[#063a42] to-[#087050] text-white">
      {/* Background radial effects */}
      <div
        className="absolute -right-36 -bottom-36 w-[440px] h-[440px] rounded-full border border-white/10 pointer-events-none"
        style={{
          boxShadow: "0 0 0 32px rgba(255,255,255,0.03), 0 0 0 64px rgba(255,255,255,0.02)",
        }}
      />
      <div className="absolute -left-24 top-1/3 w-64 h-64 rounded-full bg-[#7ed957]/15 blur-2xl pointer-events-none" />

      {/* Top Branding Section */}
      <div className="relative z-10">
        <div className="w-40 mb-10">
          <BrandLogo
            variant="default"
            priority
            className="w-full h-auto drop-shadow-sm"
          />
        </div>

        <span className="inline-block text-[10px] tracking-[0.16em] font-extrabold uppercase text-[#b7ee9b] mb-3">
          MONEY, MADE SIMPLE
        </span>
        <h2 className="text-2xl lg:text-3xl font-extrabold leading-tight text-white mb-3 font-display">
          Keuanganmu
          <br />
          lebih terhubung.
        </h2>
        <p className="text-xs text-[#c1ddd2] max-w-xs leading-relaxed mb-8">
          U-LET membantumu melihat dana yang tersebar dari satu tempat, dengan kontrol yang tetap ada di tanganmu.
        </p>

        {/* Benefits list */}
        <div className="flex flex-col gap-3.5">
          <div className="flex items-center gap-3 text-[11px] text-[#d5e9df]">
            <span className="w-7 h-7 rounded-lg bg-[#7ed957]/20 text-[#bdf396] grid place-items-center flex-shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="5" width="18" height="15" rx="2" />
                <path d="M3 8h18M16 14h2M7 5V3h10v2" />
              </svg>
            </span>
            <span>Ringkasan saldo dari akun tertaut</span>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-[#d5e9df]">
            <span className="w-7 h-7 rounded-lg bg-[#7ed957]/20 text-[#bdf396] grid place-items-center flex-shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </span>
            <span>Verifikasi dan keamanan berlapis</span>
          </div>

          <div className="flex items-center gap-3 text-[11px] text-[#d5e9df]">
            <span className="w-7 h-7 rounded-lg bg-[#7ed957]/20 text-[#bdf396] grid place-items-center flex-shrink-0">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="5" width="18" height="16" rx="2" />
                <path d="M16 3v4M8 3v4M3 10h18" />
              </svg>
            </span>
            <span>Pengingat tagihan rutin</span>
          </div>
        </div>
      </div>

      {/* Bottom Footer Section */}
      <div className="relative z-10 mt-12 pt-6 border-t border-white/10 text-[9px] text-[#8ebdaf]">
        U-LET · Universal Wallet · Prototype Experience
      </div>
    </aside>
  );
};

export default LoginAside;
