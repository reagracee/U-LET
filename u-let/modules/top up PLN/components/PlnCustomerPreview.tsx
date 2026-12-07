"use client";

import React from "react";
import { User } from "lucide-react";
import { PlnCustomerInfo } from "../types";

interface PlnCustomerPreviewProps {
  customer: PlnCustomerInfo;
}

export const PlnCustomerPreview: React.FC<PlnCustomerPreviewProps> = ({
  customer,
}) => {
  return (
    <section
      aria-label="Data pelanggan"
      className="relative overflow-hidden rounded-2xl border border-[#d4e8cf] bg-gradient-to-br from-[#f8fcf6] via-[#f2faee] to-[#ebf6e6] p-4 shadow-[0_4px_14px_rgba(2,47,58,0.03)]"
    >
      {/* Ornamen dekoratif lingkaran & titik lembut sesuai WF 18 */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full border border-[#a9d89c]/35"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-5 right-6 w-2 h-2 rounded-full bg-[#7ed957]/45"
      />

      <h3 className="text-[11px] font-heading font-extrabold text-[#477258] uppercase tracking-[0.06em] mb-3 text-left">
        Data pelanggan
      </h3>

      <div className="relative z-10 flex items-stretch gap-3.5">
        <div className="w-12 rounded-xl bg-[#e3f3dd] text-[#28804b] flex items-center justify-center shrink-0">
          <User className="w-6 h-6" strokeWidth={1.8} />
        </div>

        <div className="min-w-0 flex-1 space-y-2.5">
          {/* Baris 1: Nama Pelanggan + Tag Golongan Tarif */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <b className="text-xs sm:text-[13px] font-heading font-extrabold text-[#173e44] break-words">
              {customer.name}
            </b>
            <span className="px-2.5 py-0.5 rounded-full bg-white/85 border border-[#cbe4c4] text-[10px] font-bold text-[#2b6f45] whitespace-nowrap">
              {customer.shortTariffLabel}
            </span>
          </div>

          {/* Detail indent IDPEL & Nomor Meter dengan garis vertikal tipis */}
          <div className="pl-3 border-l-2 border-[#c6e2bd] space-y-1 text-[11px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#698278]">IDPEL</span>
              <strong className="font-mono font-semibold text-[#184448] break-all text-right">
                {customer.idpel}
              </strong>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#698278]">Nomor Meter</span>
              <strong className="font-mono font-semibold text-[#184448] break-all text-right">
                {customer.meterNumber}
              </strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
