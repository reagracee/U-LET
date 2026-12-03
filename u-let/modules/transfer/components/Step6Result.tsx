"use client";

import React, { useRef } from "react";
import { TransferReceiptData } from "../types";
import { BrandLogo } from "@/components/brand";
import { downloadReceiptAsPng } from "@/lib/receipt-download";
import { formatWibDateTime } from "@/lib/date-time";

interface Step6ResultProps {
  receipt: TransferReceiptData;
  onReset: () => void;
  onClose: () => void;
  showToast: (msg: string) => void;
}

export const Step6Result: React.FC<Step6ResultProps> = ({
  receipt,
  onReset,
  onClose,
  showToast,
}) => {
  const receiptCardRef = useRef<HTMLDivElement>(null);
  const isSuccess = receipt.success;

  const formattedAmount = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(receipt.amount);

  const destinationLabel =
    receipt.destinationType === "BANK"
      ? "Transfer Bank"
      : receipt.destinationType === "EWALLET"
      ? "Transfer E-Wallet"
      : "Antar U-LET";

  // Download Bukti Transfer PNG
  const handleDownload = async () => {
    showToast("Mengunduh bukti resmi transfer U-LET (.png)...");
    try {
      const formattedWibTime = formatWibDateTime(receipt.timestamp);
      const refCode = receipt.referenceNumber || receipt.transactionId || `TRF-${Date.now()}`;
      await downloadReceiptAsPng(
        receiptCardRef.current,
        `bukti-transfer-${refCode}.png`,
        {
          title: "Bukti Transfer Digital",
          amount: formattedAmount,
          date: formattedWibTime,
          refNumber: refCode,
          status: isSuccess ? "BERHASIL" : "GAGAL",
          details: [
            { label: "Jenis Layanan", value: destinationLabel },
            { label: "Tujuan", value: `${receipt.provider} - ${receipt.recipientName}` },
            { label: "Nomor Akun / Rekening", value: receipt.targetNumber },
            {
              label: "Metode",
              value:
                receipt.paymentMethod === "SINGLE"
                  ? "Single Source"
                  : "Multi-Payment",
            },
          ],
        }
      );
      showToast("Bukti Transfer berhasil diunduh dalam format PNG.");
    } catch (err) {
      console.error(err);
      showToast("Gagal mengunduh gambar bukti Transfer.");
    }
  };

  return (
    <div className="success-screen space-y-4 max-w-[560px] mx-auto animate-scaleUp">
      {/* Receipt Card Resmi (WF 9 Step 6A / 6B) */}
      <div
        ref={receiptCardRef}
        className="bg-white border border-[#e1ebe4] rounded-3xl p-6 sm:p-7 shadow-lg text-left relative overflow-hidden"
      >
        {/* Header Receipt: Brand Logo & Title */}
        <div className="flex flex-col items-center justify-center text-center pb-4 border-b border-[#edf2ee]">
          <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-[#eef3ef] mb-2">
            <BrandLogo variant="default" className="w-auto h-7 object-contain" />
          </div>
          <span className="text-[10px] tracking-widest font-extrabold text-[#71858a] uppercase">
            BUKTI TRANSFER DIGITAL
          </span>
        </div>

        {/* Status Icon & Title */}
        <div className="text-center py-4">
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-2.5 ${
              isSuccess
                ? "bg-[#e9f8e5] text-[#27934d] border border-[#cbe9c1] shadow-[0_0_0_8px_rgba(126,217,87,0.12)]"
                : "bg-[#fff0ef] text-[#b5423d] border border-[#fbd4d2] shadow-[0_0_0_8px_rgba(231,93,88,0.12)]"
            }`}
          >
            {isSuccess ? (
              <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            ) : (
              <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            )}
          </div>

          <h2 className="font-heading font-extrabold text-xl text-[#022f3a]">
            {isSuccess ? "Transfer Berhasil" : "Transfer Belum Berhasil"}
          </h2>
          <div
            className={`font-heading font-extrabold text-2xl sm:text-3xl mt-1.5 ${
              isSuccess ? "text-[#009339]" : "text-[#c54c4c]"
            }`}
          >
            {formattedAmount}
          </div>
          <span className="text-xs text-[#82938f] mt-1 block">{formatWibDateTime(receipt.timestamp)}</span>
        </div>

        {/* Kegagalan Rollback Notice jika gagal */}
        {!isSuccess && receipt.failureReason && (
          <div className="p-3.5 rounded-xl bg-[#fff2f0] border border-[#f8d0cc] text-[#9c3935] text-xs leading-relaxed my-3">
            <b>Informasi Reversal:</b> {receipt.failureReason}
          </div>
        )}

        {/* Rincian Transaksi */}
        <div className="space-y-2.5 py-4 border-t border-b border-[#edf2ee] text-xs">
          <div className="flex justify-between">
            <span className="text-[#6e8588]">No. Referensi</span>
            <b className="font-mono text-[#022f3a] tracking-wider">{receipt.referenceNumber}</b>
          </div>

          <div className="flex justify-between">
            <span className="text-[#6e8588]">Jenis Transaksi</span>
            <b className="text-[#022f3a]">{destinationLabel}</b>
          </div>

          <div className="flex justify-between">
            <span className="text-[#6e8588]">Tujuan</span>
            <b className="text-[#022f3a]">{receipt.provider}</b>
          </div>

          <div className="flex justify-between">
            <span className="text-[#6e8588]">Nomor Tujuan</span>
            <b className="text-[#022f3a]">{receipt.targetNumber}</b>
          </div>

          <div className="flex justify-between">
            <span className="text-[#6e8588]">Penerima</span>
            <b className="text-[#009339]">{receipt.recipientName}</b>
          </div>

          <div className="flex justify-between">
            <span className="text-[#6e8588]">Kategori</span>
            <b className="text-[#022f3a]">{receipt.category}</b>
          </div>

          {receipt.notes && (
            <div className="flex justify-between">
              <span className="text-[#6e8588]">Keterangan</span>
              <span className="text-[#022f3a] text-right italic">{receipt.notes}</span>
            </div>
          )}

          {/* Rincian Sumber Dana */}
          <div className="pt-1.5 border-t border-[#f5f8f5]">
            <span className="text-[#6e8588] block mb-1">Sumber Dana:</span>
            <div className="space-y-1 pl-3 border-l-2 border-[#7ed957]">
              {receipt.fundingBreakdown.map((item, idx) => (
                <div key={idx} className="flex justify-between text-[11px]">
                  <span className="text-[#496568]">{item.sourceName}</span>
                  <b className="text-[#022f3a]">
                    {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(item.amount)}
                  </b>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Receipt */}
        <div className="text-center pt-4">
          <p className="text-[11px] text-[#71858a]">
            Terima kasih telah bertransaksi dengan <b>U-LET</b>. Bukti ini merupakan tanda terima digital yang sah.
          </p>
        </div>
      </div>

      {/* Footer Action Buttons (WF 9 Step 6) */}
      <div className="flex items-center gap-2.5 pt-2">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 py-3 px-4 rounded-xl border border-[#d6e7d0] bg-white hover:bg-[#f7faf5] text-[#185b3e] text-xs font-bold transition-all shadow-sm cursor-pointer"
        >
          Tutup
        </button>

        <button
          type="button"
          onClick={onReset}
          className="flex-1 py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ecb46] text-[#022f3a] text-xs font-bold transition-all shadow-sm cursor-pointer"
        >
          Transfer Lain
        </button>

        {isSuccess && (
          <button
            type="button"
            onClick={handleDownload}
            title="Download Bukti Transfer"
            aria-label="Download Bukti Transfer"
            className="w-11 h-11 rounded-xl bg-[#009339] hover:bg-[#007b30] text-white flex items-center justify-center transition-all shadow-sm cursor-pointer flex-shrink-0"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
              <polyline points="7 10 12 15 17 10" />
              <line x1="12" x2="12" y1="15" y2="3" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};
