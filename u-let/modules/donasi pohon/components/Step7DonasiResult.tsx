"use client";

import React from "react";
import { Check, Clock, X } from "lucide-react";
import { BrandLogo } from "@/components/brand";
import { downloadReceiptAsPng } from "@/lib/receipt-download";
import { DonasiHistoryRecord } from "../types";
import { formatDonasiDateTime, formatDonasiMoney } from "../utils/donasi-helpers";

interface Step7DonasiResultProps {
  donation: DonasiHistoryRecord;
  receiptRef: React.RefObject<HTMLDivElement | null>;
}

function buildDetailRows(donation: DonasiHistoryRecord) {
  return [
    { label: "Jenis Transaksi", value: "Donasi Pohon" },
    { label: "Kategori Transaksi", value: "Sosial & Keluarga" },
    { label: "Program Donasi", value: donation.programName },
    { label: "Mitra Penghijauan", value: donation.partnerName },
    { label: "Sumber Dana", value: donation.sourceName },
  ];
}

export async function triggerDonasiReceiptDownload(
  element: HTMLElement | null,
  donation: DonasiHistoryRecord
) {
  await downloadReceiptAsPng(
    element,
    `U-LET_Bukti_Donasi_${donation.referenceCode}.png`,
    {
      title: "BUKTI DONASI POHON",
      amount: formatDonasiMoney(donation.amount),
      date: formatDonasiDateTime(donation.completedAt || donation.createdAt),
      refNumber: donation.referenceCode,
      status: donation.paymentStatus === "FAILED" ? "GAGAL" : "BERHASIL",
      details: buildDetailRows(donation),
    }
  );
}

export const Step7DonasiResult: React.FC<Step7DonasiResultProps> = ({
  donation,
  receiptRef,
}) => {
  const isSuccess = donation.paymentStatus === "SUCCESS";
  const isPending = donation.paymentStatus === "PENDING";

  const statusTitle = isSuccess
    ? "Donasi Pohon Berhasil"
    : isPending
    ? "Transaksi Sedang Diproses"
    : "Donasi Pohon Belum Berhasil";

  const statusSubtitle = isPending
    ? "Pembayaran donasi sedang menunggu konfirmasi."
    : !isSuccess
    ? "Transaksi tidak berhasil diproses. Silakan coba kembali."
    : "";

  const bottomText = isSuccess
    ? "Terima kasih telah menggunakan U-LET"
    : isPending
    ? "Status transaksi · Pending"
    : "Status transaksi · Gagal";

  const rows = buildDetailRows(donation);

  return (
    <div className="max-w-[540px] mx-auto animate-fadeIn">
      <div
        ref={receiptRef}
        className="rounded-[24px] border border-[#dce8de] bg-white overflow-hidden shadow-[0_14px_36px_rgba(2,47,58,0.07)]"
      >
        {/* Brand Header Banner */}
        <div className="bg-gradient-to-br from-[#f2faee] via-[#eaf6e5] to-[#e2f1dc] px-6 pt-6 pb-5 text-center border-b border-[#e3efe1]">
          <div className="inline-flex items-center justify-center rounded-[14px] bg-white border border-[#e3ece2] px-5 py-2 mb-2.5 shadow-sm">
            <BrandLogo variant="default" imgClassName="w-auto h-7 object-contain" />
          </div>
          <div className="text-[11px] font-extrabold tracking-[0.14em] text-[#557468] uppercase mb-4">
            BUKTI DONASI POHON
          </div>

          <div
            className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full shadow-sm ${
              isSuccess
                ? "bg-[#7ed957] text-[#022f3a]"
                : isPending
                ? "bg-[#fbbf24] text-[#022f3a]"
                : "bg-[#ef4444] text-white"
            }`}
          >
            {isSuccess ? (
              <Check className="w-6 h-6 stroke-[2.6]" />
            ) : isPending ? (
              <Clock className="w-6 h-6 stroke-[2.2]" />
            ) : (
              <X className="w-6 h-6 stroke-[2.6]" />
            )}
          </div>

          <h2 className="font-heading text-[20px] font-extrabold text-[#022f3a] mb-2">
            {statusTitle}
          </h2>

          <div className="font-heading text-[28px] font-extrabold text-[#022f3a]">
            {formatDonasiMoney(donation.amount)}
          </div>
          <div className="text-[12.5px] text-[#607b7e] mt-1">
            {formatDonasiDateTime(donation.completedAt || donation.createdAt)}
          </div>

          {statusSubtitle && (
            <p
              className={`mt-3 text-[13px] font-medium ${
                isPending ? "text-[#92400e]" : "text-[#b91c1c]"
              }`}
            >
              {statusSubtitle}
            </p>
          )}
        </div>

        {/* Dashed Divider */}
        <div className="relative px-6 py-2 bg-white">
          <div className="border-t-2 border-dashed border-[#dce8de]" />
        </div>

        {/* Detail Transaksi */}
        <div className="px-6 py-4 bg-white">
          <h3 className="text-[11.5px] font-extrabold tracking-[0.09em] text-[#53716a] uppercase mb-3">
            Detail Transaksi
          </h3>

          <div className="space-y-2.5 text-[13.5px]">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex items-start justify-between gap-4 py-1 border-b border-[#f2f6f2] last:border-b-0"
              >
                <span className="text-[#698084] shrink-0">{row.label}</span>
                <b className="font-semibold text-[#022f3a] text-right">
                  {row.value}
                </b>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Reference Bar */}
        <div className="bg-[#f7fbf7] border-t border-[#e5efe5] px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[12.5px]">
          <span className="text-[#5e777b]">{bottomText}</span>
          <b className="font-bold text-[#022f3a] tracking-wide">
            {donation.referenceCode}
          </b>
        </div>
      </div>
    </div>
  );
};
