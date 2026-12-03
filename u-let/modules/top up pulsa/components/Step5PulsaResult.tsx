"use client";

import React, { useEffect, useRef } from "react";
import { Check, Clock, X } from "lucide-react";
import { BrandLogo } from "@/components/brand";
import { downloadReceiptAsPng } from "@/lib/receipt-download";
import { PulsaTransactionReceipt } from "../types";
import { formatRupiah } from "../utils/phone";

interface Step5PulsaResultProps {
  receipt: PulsaTransactionReceipt;
  showToast: (msg: string) => void;
}

export const Step5PulsaResult: React.FC<Step5PulsaResultProps> = ({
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
    ? "Isi Ulang Pulsa Berhasil"
    : isPending
    ? "Transaksi Sedang Diproses"
    : "Isi Ulang Pulsa Belum Berhasil";

  const rows: Array<{ label: string; value: string; highlight?: boolean }> = [
    { label: "Jenis Transaksi", value: "Isi Ulang Pulsa" },
    { label: "Operator", value: receipt.operatorName },
    { label: "Nomor Tujuan", value: receipt.targetPhone },
    { label: "Kategori Transaksi", value: receipt.category },
    { label: "Masa Aktif", value: `${receipt.validityDays} hari` },
    { label: "Nominal Pulsa", value: formatRupiah(receipt.nominal) },
    { label: "Biaya Admin", value: formatRupiah(receipt.biayaAdmin) },
    {
      label: "Harga Pulsa",
      value: formatRupiah(receipt.totalPayment),
      highlight: true,
    },
    { label: "Sumber Dana", value: receipt.sourceName },
  ];

  const handleDownload = async () => {
    if (!isSuccess) return;
    showToast("Mengunduh bukti isi ulang pulsa (.png)...");
    try {
      await downloadReceiptAsPng(
        cardRef.current,
        `bukti-pulsa-${receipt.referenceNumber}.png`,
        {
          title: "Bukti Isi Ulang Pulsa",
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
    window.addEventListener("ulet:pulsa-download-receipt", listener);
    return () =>
      window.removeEventListener("ulet:pulsa-download-receipt", listener);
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
            BUKTI ISI ULANG PULSA
          </span>
        </div>

        {/* Status & Total */}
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

          {!isSuccess && (
            <p
              className={`text-xs leading-relaxed ${
                isPending ? "text-[#9c6510]" : "text-[#a4413c]"
              }`}
            >
              {receipt.refundMessage}
            </p>
          )}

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
        </div>

        {/* Detail Transaksi (9 baris urutan sama dengan Review) */}
        <div className="py-4 space-y-2.5 text-xs border-b border-[#edf2ee]">
          {rows.map((row) => (
            <div key={row.label} className="flex justify-between gap-3">
              <span className="text-[#728783] shrink-0">{row.label}</span>
              <b
                className={`text-right break-words max-w-[60%] ${
                  row.highlight ? "text-[#009339] font-extrabold" : "text-[#022f3a]"
                }`}
              >
                {row.value}
              </b>
            </div>
          ))}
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

export function triggerPulsaReceiptDownload() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ulet:pulsa-download-receipt"));
  }
}
