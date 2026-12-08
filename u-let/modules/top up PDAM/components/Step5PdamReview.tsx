"use client";

import React from "react";
import { PdamFundingSource, PdamInquiryResult } from "../types";
import { formatPdamRupiah, formatPdamWibDateTime } from "../utils/pdam-helpers";

interface Step5PdamReviewProps {
  inquiry: PdamInquiryResult;
  source: PdamFundingSource;
  previewTimeIso: string;
}

export const Step5PdamReview: React.FC<Step5PdamReviewProps> = ({
  inquiry,
  source,
  previewTimeIso,
}) => {
  const details = [
    { label: "Jenis Transaksi", value: "PDAM" },
    { label: "Kategori Transaksi", value: "Tagihan" },
    { label: "Nama Pelanggan", value: inquiry.customerName },
    { label: "ID Pelanggan", value: inquiry.customerId },
    { label: "Wilayah PDAM", value: inquiry.provinceName },
    { label: "Alamat", value: inquiry.address },
    { label: "Golongan Pelanggan", value: inquiry.tariffGroup },
    { label: "Periode Tagihan", value: inquiry.period },
    { label: "Pemakaian Air", value: `${inquiry.waterUsageM3} m³` },
    { label: "Tagihan Air", value: formatPdamRupiah(inquiry.waterAmount) },
    {
      label: "Denda Keterlambatan",
      value: formatPdamRupiah(inquiry.penaltyAmount),
    },
    { label: "Biaya Administrasi", value: formatPdamRupiah(inquiry.adminFee) },
    {
      label: "Total Pembayaran",
      value: formatPdamRupiah(inquiry.totalAmount),
      highlight: true,
    },
    { label: "Sumber Dana", value: source.name },
  ];

  return (
    <div className="space-y-4 animate-fadeIn">
      <h2 className="font-heading font-extrabold text-[19px] sm:text-[21px] text-[#022f3a]">
        Ringkasan Transaksi
      </h2>

      {/* Card Total Pembayaran */}
      <div className="rounded-2xl border border-[#d6eccf] bg-[#f4fbf1] p-5 text-center space-y-1">
        <span className="block text-xs font-bold text-[#4e7762]">
          Total Pembayaran
        </span>
        <strong className="block font-heading font-extrabold text-2xl sm:text-3xl text-[#105c31]">
          {formatPdamRupiah(inquiry.totalAmount)}
        </strong>
        <small className="block text-[11px] text-[#6d847f] font-medium">
          {formatPdamWibDateTime(previewTimeIso)}
        </small>
      </div>

      {/* Card Detail Transaksi sesuai urutan WF 19 Step 5 */}
      <div className="rounded-2xl border border-[#dce8df] bg-white px-4 py-2 divide-y divide-[#eef3ee] shadow-xs">
        {details.map((row) => (
          <div
            key={row.label}
            className="py-2.5 flex items-start justify-between gap-4 text-xs"
          >
            <span className="text-[#698084] shrink-0">{row.label}</span>
            <b
              className={`text-right break-words max-w-[60%] ${
                row.highlight
                  ? "font-heading font-extrabold text-sm text-[#009339]"
                  : "font-bold text-[#022f3a]"
              }`}
            >
              {row.value}
            </b>
          </div>
        ))}
      </div>
    </div>
  );
};
