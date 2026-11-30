"use client";

import React, { useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { BrandLogo } from "@/components/brand";

interface HeaderProps {
  onActionClick: (action: "daftar" | "masuk") => void;
  isLoggedIn?: boolean;
  onGoToDashboard?: () => void;
}

export default function Header({ onActionClick, isLoggedIn = false, onGoToDashboard }: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <header className="sticky top-0 z-50 h-[76px] sm:h-[82px] w-full bg-white/95 backdrop-blur-md border-b border-[#022f3a]/10 transition-all">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-8 h-full flex items-center justify-between gap-4 sm:gap-7">
        {/* Brand Logo (WF 1_Landing Page: U-LET_Brand Logo.png) */}
        <button
          onClick={() => scrollTo("beranda")}
          className="flex items-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-[#7ed957] rounded-xl p-1 transition-transform hover:opacity-95"
          aria-label="U-LET Beranda"
        >
          <BrandLogo width={145} height={52} priority alt="U-LET Brand Logo" />
        </button>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6 lg:gap-8 ml-auto font-bold text-sm text-[#577074]">
          <button
            onClick={() => scrollTo("beranda")}
            className="hover:text-[#022f3a] transition-colors py-2 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 hover:after:w-full after:h-0.5 after:bg-[#7ed957] after:transition-all"
          >
            Beranda
          </button>
          <button
            onClick={() => scrollTo("profil")}
            className="hover:text-[#022f3a] transition-colors py-2 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 hover:after:w-full after:h-0.5 after:bg-[#7ed957] after:transition-all"
          >
            Profil
          </button>
          <button
            onClick={() => scrollTo("layanan")}
            className="hover:text-[#022f3a] transition-colors py-2 relative after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-0 hover:after:w-full after:h-0.5 after:bg-[#7ed957] after:transition-all"
          >
            Layanan
          </button>
        </nav>

        {/* Action Buttons: Tampilkan "Kembali ke U-LET" jika sudah login */}
        <div className="flex items-center gap-2 sm:gap-3">
          {isLoggedIn ? (
            <button
              onClick={onGoToDashboard}
              className="px-4 py-2 sm:px-5 sm:py-2.5 rounded-xl bg-[#7ed957] text-[#022f3a] text-xs sm:text-sm font-extrabold hover:bg-[#6ecb47] hover:shadow-lg hover:shadow-[#7ed957]/30 transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <span>Kembali ke U-LET</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          ) : (
            <>
              <button
                onClick={() => onActionClick("masuk")}
                className="px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl border border-[#cdded1] bg-white text-[#022f3a] text-xs sm:text-sm font-bold hover:bg-[#f8fcf5] hover:border-[#009339] transition-all cursor-pointer shadow-sm active:scale-95"
              >
                Masuk
              </button>
              <button
                onClick={() => onActionClick("daftar")}
                className="px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl bg-[#7ed957] text-[#022f3a] text-xs sm:text-sm font-extrabold hover:bg-[#6ecb47] hover:shadow-lg hover:shadow-[#7ed957]/30 transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <span>Daftar Sekarang</span>
                <ArrowRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </>
          )}

          {/* Mobile hamburger toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 rounded-xl border border-[#dce8de] text-[#022f3a] hover:bg-slate-50"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-[#022f3a]/10 px-6 py-4 flex flex-col gap-3 shadow-xl animate-in slide-in-from-top-2">
          <button
            onClick={() => scrollTo("beranda")}
            className="text-left font-bold text-sm text-[#022f3a] py-2 border-b border-slate-100"
          >
            Beranda
          </button>
          <button
            onClick={() => scrollTo("profil")}
            className="text-left font-bold text-sm text-[#022f3a] py-2 border-b border-slate-100"
          >
            Profil
          </button>
          <button
            onClick={() => scrollTo("layanan")}
            className="text-left font-bold text-sm text-[#022f3a] py-2 border-b border-slate-100"
          >
            Layanan
          </button>
        </div>
      )}
    </header>
  );
}
