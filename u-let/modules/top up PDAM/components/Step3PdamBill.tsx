"use client";

import React from "react";
import { User } from "lucide-react";
import { PdamInquiryResult } from "../types";
import { formatPdamRupiah } from "../utils/pdam-helpers";

interface Step3PdamBillProps {
  inquiry: PdamInquiryResult;
}

export const Step3PdamBill: React.FC<Step3PdamBillProps> = ({ inquiry }) => {
  const rows = [
    { label: "Nama Pelanggan", value: inquiry.customerName },
    { label: "ID Pelanggan", value: inquiry.customerId },
    { label: "Alamat", value: inquiry.address },
    { label: "Golongan", value: inquiry.tariffGroup },
    { label: "Pemakaian Air", value: `${inquiry.waterUsageM3} m³` },
    { label: "Tagihan Air", value: formatPdamRupiah(inquiry.waterAmount) },
    {
      label: "Denda Keterlambatan",
      value: formatPdamRupiah(inquiry.penaltyAmount),
    },
    { label: "Biaya Administrasi", value: formatPdamRupiah(inquiry.adminFee) },
  ];

  return (
    <div className="space-y-4 animate-fadeIn">
      <h2 className="font-heading font-extrabold text-[19px] sm:text-[21px] text-[#022f3a]">
        Rincian Tagihan
      </h2>

      {/* Card Data Pelanggan */}
      <section className="p-4 rounded-2xl border border-[#dce8df] bg-white shadow-xs flex items-start gap-3.5">
        <span className="w-11 h-11 rounded-full bg-[#e8f6e4] text-[#17703b] grid place-items-center shrink-0">
          <User className="w-5 h-5" />
        </span>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <strong className="font-heading font-extrabold text-sm text-[#022f3a]">
              {inquiry.customerName}
            </strong>
            <span className="px-2.5 py-0.5 rounded-full bg-[#eef7eb] border border-[#d1e9ca] text-[10px] font-bold text-[#17683f]">
              {inquiry.tariffGroup}
            </span>
          </div>
          <p className="text-xs font-mono font-bold text-[#3f5d61]">
            ID: {inquiry.customerId}
          </p>
          <p className="text-[11px] text-[#6d8285] leading-relaxed">
            {inquiry.address}
          </p>
        </div>
      </section>

      {/* Card Rincian Tagihan PDAM */}
      <section className="rounded-2xl border border-[#dce8df] bg-white shadow-xs overflow-hidden">
        <div className="px-4 py-3.5 bg-[#f7fbf5] border-b border-[#e5eee6] flex items-center justify-between gap-2">
          <div>
            <span className="block text-[10px] font-extrabold tracking-widest text-[#68817d] uppercase">
              PERIODE TAGIHAN
            </span>
            <b className="block font-heading font-extrabold text-sm text-[#022f3a] mt-0.5">
              {inquiry.period}
            </b>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#fff3df] border border-[#f5dfa6] text-[10px] font-extrabold text-[#9b610a]">
            Belum Lunas
          </span>
        </div>

        <div className="px-4 py-3 divide-y divide-[#eef3ee]">
          {rows.map((row) => (
            <div
              key={row.label}
              className="py-2.5 flex items-start justify-between gap-4 text-xs"
            >
              <span className="text-[#698084] shrink-0">{row.label}</span>
              <b className="text-[#022f3a] font-bold text-right break-words">
                {row.value}
              </b>
            </div>
          ))}
        </div>

        <div className="px-4 py-3.5 bg-[#f2f9ef] border-t border-[#d8ead3] flex items-center justify-between gap-3">
          <span className="font-heading font-extrabold text-xs sm:text-sm text-[#022f3a]">
            Total Tagihan PDAM
          </span>
          <strong className="font-heading font-extrabold text-lg sm:text-xl text-[#009339]">
            {formatPdamRupiah(inquiry.totalAmount)}
          </strong>
        </div>
      </section>
    </div>
  );
};
