"use client";

import React from "react";
import { Phone, Mail } from "lucide-react";
import { BrandLogo } from "@/components/brand";

export default function Footer() {
  return (
    <footer className="relative overflow-hidden bg-[#022f3a] text-white pt-16 pb-8">
      {/* Ambient background decoration */}
      <div className="absolute right-[-190px] top-[-300px] w-[470px] h-[470px] rounded-full border border-[#7ed957]/15 pointer-events-none" />

      <div className="max-w-[1200px] mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-8 pb-12 border-b border-white/10">
          {/* Brand & About (WF 1 & MU 1: U-LET_Brand Logo.png) */}
          <div className="md:col-span-5">
            <BrandLogo variant="on-dark" width={140} height={46} className="mb-5" alt="U-LET Brand Logo" />
            <p className="text-xs sm:text-sm text-[#bed4ce] leading-relaxed max-w-[380px]">
              Konsep <em>money aggregator</em> dan <em>payment orchestrator</em> untuk membantu pengguna
              mengelola berbagai sumber dana digital dalam satu antarmuka yang transparan.
            </p>
          </div>

          {/* Contact (WF 1_Landing Page: Call center: 021-12345678, Email: customer.support@ulet.id) */}
          <div className="md:col-span-4">
            <h3 className="font-heading font-extrabold text-sm sm:text-base text-white mb-4">
              Bantuan &amp; Kontak
            </h3>
            <div className="space-y-3">
              <div className="flex items-center gap-3 text-xs sm:text-sm text-[#d4e4df]">
                <Phone className="w-4 h-4 text-[#7ed957] shrink-0" />
                <span>021-12345678</span>
              </div>
              <div className="flex items-center gap-3 text-xs sm:text-sm text-[#d4e4df]">
                <Mail className="w-4 h-4 text-[#7ed957] shrink-0" />
                <span>customer.support@ulet.id</span>
              </div>
            </div>
          </div>

          {/* Social Media (WF 1_Landing Page: Instagram, Facebook, X, Threads, Whatsapp, Blogger) */}
          <div className="md:col-span-3">
            <h3 className="font-heading font-extrabold text-sm sm:text-base text-white mb-4">
              Ikuti Kami
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {/* Instagram */}
              <a
                href="#instagram"
                aria-label="Instagram"
                className="w-9 h-9 rounded-xl border border-white/20 bg-white/5 flex items-center justify-center text-[#e7f3ed] hover:bg-white/15 hover:border-white/40 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-currentColor stroke-2">
                  <rect height="20" rx="5" width="20" x="2" y="2" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
              </a>

              {/* Facebook */}
              <a
                href="#facebook"
                aria-label="Facebook"
                className="w-9 h-9 rounded-xl border border-white/20 bg-white/5 flex items-center justify-center text-[#e7f3ed] hover:bg-white/15 hover:border-white/40 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-currentColor">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
              </a>

              {/* X */}
              <a
                href="#x"
                aria-label="X"
                className="w-9 h-9 rounded-xl border border-white/20 bg-white/5 flex items-center justify-center text-[#e7f3ed] hover:bg-white/15 hover:border-white/40 transition-colors font-bold text-xs"
              >
                𝕏
              </a>

              {/* Threads */}
              <a
                href="#threads"
                aria-label="Threads"
                className="w-9 h-9 rounded-xl border border-white/20 bg-white/5 flex items-center justify-center text-[#e7f3ed] hover:bg-white/15 hover:border-white/40 transition-colors font-bold text-xs"
              >
                @
              </a>

              {/* WhatsApp */}
              <a
                href="#whatsapp"
                aria-label="WhatsApp"
                className="w-9 h-9 rounded-xl border border-white/20 bg-white/5 flex items-center justify-center text-[#e7f3ed] hover:bg-white/15 hover:border-white/40 transition-colors"
              >
                <svg viewBox="0 0 24 24" className="w-4 h-4 fill-none stroke-currentColor stroke-2">
                  <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                </svg>
              </a>

              {/* Blogger */}
              <a
                href="#blogger"
                aria-label="Blogger"
                className="w-9 h-9 rounded-xl border border-white/20 bg-white/5 flex items-center justify-center text-[#e7f3ed] hover:bg-white/15 hover:border-white/40 transition-colors font-black text-xs"
              >
                B
              </a>
            </div>
          </div>
        </div>

        {/* Footer Bottom */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-[#97b5ae]">
          <p className="max-w-[720px] text-center sm:text-left leading-relaxed">
            © 2026 U-LET • Universal Wallet
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 shrink-0">
            <a href="/terms" className="hover:text-white underline underline-offset-2 transition-colors">
              Syarat &amp; Ketentuan
            </a>
            <a href="/privacy" className="hover:text-white underline underline-offset-2 transition-colors">
              Kebijakan Privasi
            </a>
            <span className="font-semibold">Versi Konsep 1.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
