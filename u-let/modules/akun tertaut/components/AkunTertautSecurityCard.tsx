"use client";

import React from "react";

export const AkunTertautSecurityCard: React.FC = () => {
  return (
    <section
      aria-label="Informasi Keamanan dan Sumber Dana"
      className="p-5 rounded-2xl bg-gradient-to-r from-[#f7fbf5] to-[#edf5eb] border border-[#d8e9d4] shadow-sm flex items-start gap-4 mb-8"
    >
      <div className="w-10 h-10 rounded-xl bg-[#e1f5d8] text-[#1b7a42] flex items-center justify-center flex-shrink-0 mt-0.5">
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      </div>

      <div className="text-xs text-[#346d4d] leading-relaxed">
        <strong className="block text-xs font-bold text-[#1d5c38] mb-1">
          Saldo tetap berada di penyedia asal.
        </strong>
        <p className="text-[#49795d]">
          U-LET mengonsolidasikan informasi dari akun yang ditautkan melalui standar Open API / SNAP BI yang aman.
          Kredensial seperti PIN dan OTP tidak pernah disimpan di U-LET, dan kamu dapat mencabut izin akses kapan saja
          melalui menu kelola sumber dana.
        </p>
      </div>
    </section>
  );
};
