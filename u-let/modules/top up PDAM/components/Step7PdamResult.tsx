"use client";

import React from "react";
import { Check, Clock, X } from "lucide-react";
import { BrandLogo } from "@/components/brand";
import { downloadReceiptAsPng } from "@/lib/receipt-download";
import { PdamTransactionReceipt } from "../types";
import { formatPdamRupiah, formatPdamWibDateTime } from "../utils/pdam-helpers";

interface Step7PdamResultProps {
  receipt: PdamTransactionReceipt;
  receiptRef: React.RefObject<HTMLDivElement | null>;
}

function buildDetailRows(receipt: PdamTransactionReceipt) {
  return [
    { label: "Jenis Transaksi", value: receipt.transactionType },
    { label: "Kategori Transaksi", value: receipt.category },
    { label: "Nama Pelanggan", value: receipt.customerName },
    { label: "ID Pelanggan", value: receipt.customerId },
    { label: "Wilayah PDAM", value: receipt.provinceName },
    { label: "Alamat", value: receipt.address },
    { label: "Golongan Pelanggan", value: receipt.tariffGroup },
    { label: "Periode Tagihan", value: receipt.period },
    { label: "Pemakaian Air", value: `${receipt.waterUsageM3} m³` },
    { label: "Tagihan Air", value: formatPdamRupiah(receipt.waterAmount) },
    {
      label: "Denda Keterlambatan",
      value: formatPdamRupiah(receipt.penaltyAmount),
    },
    { label: "Biaya Administrasi", value: formatPdamRupiah(receipt.adminFee) },
    {
      label: "Total Pembayaran",
      value: formatPdamRupiah(receipt.totalPayment),
      highlight: true,
    },
    { label: "Sumber Dana", value: receipt.sourceName },
  ];
}

export async function triggerPdamReceiptDownload(
  element: HTMLElement | null,
  receipt: PdamTransactionReceipt
) {
  await downloadReceiptAsPng(
    element,
    `bukti-pdam-${receipt.referenceNumber}.png`,
    {
      title: "BUKTI PEMBAYARAN PDAM",
      amount: formatPdamRupiah(receipt.totalPayment),
      date: formatPdamWibDateTime(receipt.completedAt || receipt.transactionAt),
      refNumber: receipt.referenceNumber,
      status: receipt.status === "FAILED" ? "GAGAL" : "BERHASIL",
      details: buildDetailRows(receipt).map((r) => ({
        label: r.label,
        value: r.value,
      })),
    }
  );
}

export const Step7PdamResult: React.FC<Step7PdamResultProps> = ({
  receipt,
  receiptRef,
}) => {
  const isSuccess = receipt.status === "SUCCESS";
  const isPending = receipt.status === "PENDING";

  const statusTitle = isSuccess
    ? "Pembayaran PDAM Berhasil"
    : isPending
    ? "Transaksi Sedang Diproses"
    : "Pembayaran PDAM Belum Berhasil";

  const footerStatusText = isSuccess
    ? "Terima kasih telah menggunakan U-LET"
    : isPending
    ? "Status transaksi · Pending"
    : "Status transaksi · Gagal";

  const rows = buildDetailRows(receipt);

  return (
    <div className="max-w-[540px] mx-auto animate-fadeIn">
      <div
        ref={receiptRef}
        className="relative rounded-[18px] border border-[#e0e9e1] bg-white px-5 py-6 sm:px-7 shadow-[0_8px_24px_rgba(2,47,58,0.06)] overflow-hidden"
      >
        <div
          className={`absolute inset-x-0 top-0 h-1.5 ${
            isSuccess
              ? "bg-gradient-to-r from-[#7ed957] to-[#009339]"
              : isPending
              ? "bg-[#e3a022]"
              : "bg-[#d6514b]"
          }`}
        />

        {/* Brand Header U-LET resmi */}
        <div className="mx-auto mb-2.5 w-fit px-4 py-2 rounded-xl bg-white border border-[#e7eee8] shadow-2xs flex items-center justify-center">
          <BrandLogo variant="default" className="w-auto h-7 object-contain" />
        </div>

        <p className="text-center text-[10px] font-extrabold tracking-[0.15em] text-[#789087] uppercase mb-4">
          BUKTI PEMBAYARAN PDAM
        </p>

        {/* Indikator Status */}
        <div
          className={`w-[58px] h-[58px] rounded-full mx-auto mb-3 grid place-items-center border ${
            isSuccess
              ? "bg-[#eaf8e5] border-[#d4edca] text-[#19884a]"
              : isPending
              ? "bg-[#fff5df] border-[#f4e5b9] text-[#b07c16]"
              : "bg-[#fff0ef] border-[#f4d6d4] text-[#cf4b4b]"
          }`}
        >
          {isSuccess ? (
            <Check className="w-7 h-7" strokeWidth={2.5} />
          ) : isPending ? (
            <Clock className="w-7 h-7" strokeWidth={2.2} />
          ) : (
            <X className="w-7 h-7" strokeWidth={2.5} />
          )}
        </div>

        <h2 className="text-center font-heading font-extrabold text-xl text-[#022f3a]">
          {statusTitle}
        </h2>

        {isPending && (
          <p className="text-center text-xs text-[#698084] mt-1">
            Menunggu konfirmasi dari penyedia layanan PDAM.
          </p>
        )}

        <div className="text-center mt-2 mb-4">
          <strong
            className={`font-heading font-extrabold text-2xl sm:text-3xl ${
              isSuccess
                ? "text-[#009339]"
                : isPending
                ? "text-[#a46f0e]"
                : "text-[#c44540]"
            }`}
          >
            {formatPdamRupiah(receipt.totalPayment)}
          </strong>
          <span className="block text-[11px] text-[#7c908b] mt-1">
            {formatPdamWibDateTime(receipt.completedAt || receipt.transactionAt)}
          </span>
        </div>

        <hr className="border-0 border-t border-dashed border-[#d6e5d9] my-3" />

        {/* Detail Transaksi */}
        <div className="divide-y divide-[#eef3ee]">
          {rows.map((row) => (
            <div
              key={row.label}
              className="py-2 flex items-start justify-between gap-4 text-xs"
            >
              <span className="text-[#70858a] shrink-0">{row.label}</span>
              <b
                className={`text-right break-words max-w-[60%] ${
                  row.highlight
                    ? "font-heading font-extrabold text-sm text-[#009339]"
                    : "font-semibold text-[#022f3a]"
                }`}
              >
                {row.value}
              </b>
            </div>
          ))}
        </div>

        {!isSuccess && !isPending && (
          <div className="mt-3 p-3 rounded-xl border border-[#f5d5d3] bg-[#fff5f4] text-xs font-semibold text-[#b3423d]">
            {receipt.refundMessage}
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-dashed border-[#d6e5d9] flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-[#758b87]">
          <span>{footerStatusText}</span>
          <b className="font-mono font-bold text-[#022f3a]">
            Ref: {receipt.referenceNumber}
          </b>
        </div>
      </div>
    </div>
  );
};
