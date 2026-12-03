"use client";

import React, { useEffect, useRef } from "react";
import { Check, Clock, X } from "lucide-react";
import { BrandLogo } from "@/components/brand";
import { downloadReceiptAsPng } from "@/lib/receipt-download";
import { formatRupiah } from "@/modules/top up pulsa/utils/phone";
import { DataPackageReceipt } from "../types";

interface Step5DataPackageResultProps {
  receipt: DataPackageReceipt;
  showToast: (msg: string) => void;
}

export const Step5DataPackageResult: React.FC<Step5DataPackageResultProps> = ({
  receipt,
  showToast,
}) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const isSuccess = receipt.status === "SUCCESS";
  const isPending = receipt.status === "PENDING";

  const formattedTime =
    new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Jakarta",
    }).format(new Date(receipt.transactionAt)) + " WIB";

  const title = isSuccess
    ? "Pembelian Paket Data Berhasil"
    : isPending
    ? "Transaksi Sedang Diproses"
    : "Pembelian Paket Data Belum Berhasil";

  const rows: Array<{ label: string; value: string; isTotal?: boolean }> = [
    { label: "Jenis Transaksi", value: "Isi Ulang Paket Data" },
    { label: "Operator", value: receipt.operatorName },
    { label: "Nomor Tujuan", value: receipt.targetPhone },
    { label: "Kategori Transaksi", value: receipt.category },
    { label: "Nama Paket", value: receipt.packageName },
    { label: "Rincian Paket", value: receipt.packageDetail },
    { label: "Kuota", value: receipt.quota },
    { label: "Masa Berlaku", value: `${receipt.validityDays} hari` },
    { label: "Harga Paket", value: formatRupiah(receipt.hargaPaket) },
    { label: "Biaya Admin", value: formatRupiah(receipt.biayaAdmin) },
    {
      label: "Total Pembayaran",
      value: formatRupiah(receipt.totalPayment),
      isTotal: true,
    },
    { label: "Sumber Dana", value: receipt.sourceName },
  ];

  const handleDownload = async () => {
    if (!isSuccess) return;
    showToast("Mengunduh bukti isi ulang paket data (.png)...");
    try {
      await downloadReceiptAsPng(
        cardRef.current,
        `bukti-paket-data-${receipt.referenceNumber}.png`,
        {
          title: "Bukti Isi Ulang Paket Data",
          amount: formatRupiah(receipt.totalPayment),
          date: formattedTime,
          refNumber: receipt.referenceNumber,
          status: "BERHASIL",
          details: rows.map((r) => ({ label: r.label, value: r.value })),
        }
      );
      showToast("Bukti transaksi berhasil diunduh (.png).");
    } catch {
      showToast("Gagal mengunduh gambar bukti transaksi.");
    }
  };

  useEffect(() => {
    const listener = () => handleDownload();
    window.addEventListener("ulet:paket-data-download-receipt", listener);
    return () =>
      window.removeEventListener("ulet:paket-data-download-receipt", listener);
  });

  return (
    <div className="max-w-md mx-auto py-1 animate-fadeIn">
      <div
        ref={cardRef}
        className="bg-white border border-[#dce8df] rounded-3xl p-6 shadow-md relative overflow-hidden"
      >
        <div
          className={`absolute inset-x-0 top-0 h-1.5 ${
            isSuccess
              ? "bg-[#009339]"
              : isPending
              ? "bg-[#e29b25]"
              : "bg-[#d85c54]"
          }`}
        />

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center pb-4 border-b border-[#edf2ee]">
          <div className="bg-white px-4 py-2 rounded-xl border border-[#eef3ef] shadow-2xs mb-2">
            <BrandLogo variant="default" className="w-auto h-7 object-contain" />
          </div>
          <span className="text-[10px] tracking-widest font-extrabold text-[#71858a] uppercase">
            BUKTI ISI ULANG PAKET DATA
          </span>
        </div>

        {/* Status Icon + Total + Explanation */}
        <div className="text-center py-4 space-y-2 border-b border-dashed border-[#dce7de]">
          <div
            className={`w-14 h-14 rounded-full grid place-items-center mx-auto ${
              isSuccess
                ? "bg-[#e9f8e5] text-[#27934d] border border-[#cbe9c1]"
                : isPending
                ? "bg-[#fff7e6] text-[#c57d10] border border-[#f5dfa8]"
                : "bg-[#fff0ef] text-[#b5423d] border border-[#fbd4d2]"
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

          <h2 className="font-heading font-extrabold text-lg text-[#022f3a]">
            {title}
          </h2>

          <div>
            <strong
              className={`block font-heading font-extrabold text-2xl ${
                isSuccess
                  ? "text-[#107839]"
                  : isPending
                  ? "text-[#b67510]"
                  : "text-[#b5423d]"
              }`}
            >
              {formatRupiah(receipt.totalPayment)}
            </strong>
            <span className="block text-xs text-[#7c908b] mt-0.5">
              {formattedTime}
            </span>
          </div>

          <p
            className={`text-xs leading-relaxed ${
              isSuccess
                ? "text-[#2c7246]"
                : isPending
                ? "text-[#9c6510]"
                : "text-[#a4413c]"
            }`}
          >
            {receipt.refundMessage}
          </p>
        </div>

        {/* Detail Transaksi (12 baris) */}
        <div className="py-3 -mx-6 px-6 border-b border-[#edf2ee]">
          <div className="divide-y divide-[#edf2ee]">
            {rows.map((row) => (
              <div
                key={row.label}
                className={`flex justify-between gap-3 py-2 text-xs ${
                  row.isTotal ? "-mx-6 px-6 bg-[#eef9ea]" : ""
                }`}
              >
                <span
                  className={`shrink-0 ${
                    row.isTotal
                      ? "text-[#146535] font-extrabold"
                      : "text-[#728783]"
                  }`}
                >
                  {row.label}
                </span>
                <b
                  className={`text-right break-words max-w-[60%] ${
                    row.isTotal
                      ? "text-[#009339] font-extrabold"
                      : "text-[#022f3a]"
                  }`}
                >
                  {row.value}
                </b>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Receipt Footer */}
        <div className="pt-4 flex items-center justify-between gap-3 text-xs">
          {isSuccess ? (
            <>
              <span className="text-[#61787d]">
                Terima kasih telah menggunakan U-LET
              </span>
              <b className="font-heading font-extrabold text-[#022f3a] text-right">
                {receipt.referenceNumber}
              </b>
            </>
          ) : isPending ? (
            <>
              <span className="text-[#9c6510] font-semibold">
                Status transaksi · Pending
              </span>
              <b className="font-heading font-extrabold text-[#022f3a] text-right">
                {receipt.referenceNumber}
              </b>
            </>
          ) : (
            <>
              <span className="text-[#b84742] font-semibold">
                {receipt.refundMessage}
              </span>
              <b className="font-heading font-extrabold text-[#022f3a] text-right">
                {receipt.referenceNumber}
              </b>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export function triggerDataPackageReceiptDownload() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ulet:paket-data-download-receipt"));
  }
}
