"use client";

import React, { useRef } from "react";
import { BrandLogo } from "@/components/brand";
import { TopupReceiptData } from "../types";
import { downloadReceiptAsPng } from "@/lib/receipt-download";

interface Step5ResultProps {
  receipt: TopupReceiptData;
  onClose: () => void;
  onAgain: () => void;
  showToast: (msg: string) => void;
}

export const Step5Result: React.FC<Step5ResultProps> = ({
  receipt,
  onClose,
  onAgain,
  showToast,
}) => {
  const receiptCardRef = useRef<HTMLElement>(null);
  const isSuccess = receipt.success;

  const formattedAmount = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(receipt.amount);

  const formattedDate = new Intl.DateTimeFormat("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
    timeZone: "Asia/Jakarta",
  }).format(new Date(receipt.timestamp)) + " WIB";

  const handleDownload = async () => {
    showToast("Mengunduh bukti resmi Top Up U-LET (.png)...");
    try {
      await downloadReceiptAsPng(
        receiptCardRef.current,
        `bukti-topup-${receipt.referenceNumber || Date.now()}.png`,
        {
          title: "Bukti Top Up U-LET",
          amount: formattedAmount,
          date: formattedDate,
          refNumber: receipt.referenceNumber || `TOP-${Date.now()}`,
          status: isSuccess ? "BERHASIL" : "GAGAL",
          details: [
            { label: "Jenis Transaksi", value: "Top Up U-LET" },
            { label: "Tujuan", value: "U-LET" },
            { label: "Nomor Telepon / ID", value: receipt.userPhone },
            { label: "Kategori Transaksi", value: "Lainnya" },
            {
              label: "Metode",
              value: receipt.mode === "single" ? "Single Source" : "Multi-Payment",
            },
          ],
        }
      );
      showToast("Bukti Top Up berhasil diunduh dalam format PNG.");
    } catch (err) {
      console.error(err);
      showToast("Gagal mengunduh gambar bukti Top Up.");
    }
  };

  return (
    <div className={`success-screen max-w-[540px] mx-auto space-y-4 py-2 animate-scaleUp ${isSuccess ? "is-success" : "is-failed"}`}>
      {/* Official Receipt Card (WF 10 Step 5A / 5B) */}
      <section
        ref={receiptCardRef}
        className="receipt-card p-6 sm:p-7 rounded-3xl border border-[#dfe8e0] bg-white shadow-lg text-left relative overflow-hidden"
      >
        {/* Brand Header */}
        <div className="receipt-brand flex flex-col items-center justify-center text-center pb-3">
          <div className="receipt-brand-panel px-5 py-3 rounded-2xl bg-white border border-[#edf3ee] shadow-sm mb-2 flex items-center justify-center">
            <BrandLogo variant="default" width={120} height={48} imgClassName="max-h-9 w-auto object-contain" />
          </div>
          <span className="receipt-brand-caption text-[10px] tracking-widest font-extrabold text-[#71877d] uppercase">
            BUKTI TOP UP
          </span>
        </div>

        {/* Status Icon & Title */}
        <div className="text-center my-3">
          <div
            className={`success-mark w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3 ${
              isSuccess
                ? "bg-[#eaf8e6] text-[#27934d] border border-[#cbe9c1] shadow-[0_0_0_8px_rgba(126,217,87,0.12)]"
                : "bg-[#fdeded] text-[#d84b4b] border border-[#f8c6c6] shadow-[0_0_0_8px_rgba(216,75,75,0.1)]"
            }`}
          >
            {isSuccess ? (
              <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
                <path d="M20 6 9 17l-5-5" />
              </svg>
            ) : (
              <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.8">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            )}
          </div>

          <h2 className="font-heading font-black text-xl sm:text-2xl text-[#022f3a]">
            {isSuccess ? "Top Up berhasil" : "Top Up belum berhasil"}
          </h2>

          <div className="result-amount my-2">
            <strong
              className={`block font-heading font-black text-2xl sm:text-3xl ${
                isSuccess ? "text-[#009339]" : "text-[#d84b4b]"
              }`}
            >
              {formattedAmount}
            </strong>
            <span className="block text-xs text-[#809590] mt-0.5">
              {formattedDate}
            </span>
          </div>
        </div>

        {/* Divider */}
        <div className="receipt-divider border-t border-dashed border-[#d5e0d6] my-4" />

        {/* Transaction Details Summary (WF 10) */}
        <div className="result-summary space-y-2.5 text-xs">
          <div className="review-line flex items-center justify-between py-1 border-b border-[#f3f7f4]">
            <span className="text-[#7d908b]">Jenis Transaksi</span>
            <b className="font-bold text-[#21484c]">Top Up U-LET</b>
          </div>

          <div className="review-line flex items-center justify-between py-1 border-b border-[#f3f7f4]">
            <span className="text-[#7d908b]">Tujuan</span>
            <b className="font-bold text-[#21484c]">U-LET</b>
          </div>

          <div className="review-line flex items-center justify-between py-1 border-b border-[#f3f7f4]">
            <span className="text-[#7d908b]">Nomor telepon / ID U-LET</span>
            <b className="font-bold text-[#21484c]">{receipt.userPhone}</b>
          </div>

          <div className="review-line flex items-center justify-between py-1 border-b border-[#f3f7f4]">
            <span className="text-[#7d908b]">Kategori Transaksi</span>
            <b className="font-bold text-[#21484c]">Lainnya</b>
          </div>

          <div className="review-line flex items-center justify-between py-1 border-b border-[#f3f7f4]">
            <span className="text-[#7d908b]">Keterangan</span>
            <b className="font-bold text-[#21484c]">-</b>
          </div>

          {/* Sumber Dana Breakdown (Indented) */}
          <div className="review-line py-1">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[#7d908b]">Sumber Dana</span>
              <span className="text-[10px] font-bold uppercase text-[#2f8343]">
                {receipt.mode === "single" ? "Single Source" : "Multi-Payment"}
              </span>
            </div>

            <div className="ml-3 pl-3 border-l-2 border-[#8bcf78]/40 space-y-1 pt-1">
              {receipt.fundingBreakdown.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between text-xs"
                >
                  <span className="text-[#496669] flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#009339]" />
                    {item.name}
                  </span>
                  <b className="font-bold text-[#21484c]">
                    Rp{item.amount.toLocaleString("id-ID")}
                  </b>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Note & Reference Number (WF 10) */}
        <div className="receipt-bottom mt-5 pt-3 border-t border-[#edf2ee] flex items-center justify-between text-[11px]">
          <span className="text-[#7a8f89]">
            {isSuccess
              ? "Terima kasih telah menggunakan U-LET"
              : "Status transaksi"}
          </span>
          <b className="font-mono font-bold text-[#1b4e47]">
            {isSuccess ? receipt.referenceNumber : "Tidak berhasil (Rollback 100%)"}
          </b>
        </div>
      </section>

      {/* Footer Actions (WF 10) */}
      <div className="panel-footer pt-3 border-t border-[#edf2ee] flex items-center gap-2.5">
        <button
          type="button"
          onClick={onClose}
          className="btn btn-outline flex-1 min-h-[44px] rounded-xl border border-[#d7e4dc] bg-white text-xs font-bold text-[#59716c] hover:bg-[#f7fbf6] transition-all cursor-pointer"
        >
          Tutup
        </button>

        <button
          type="button"
          onClick={onAgain}
          className="btn btn-primary flex-1 min-h-[44px] rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#163d28] text-xs font-bold shadow-md shadow-[#7ed957]/20 transition-all cursor-pointer"
        >
          Top Up Lagi
        </button>

        {/* Tombol Download icon 1:1 (WF 10: Hanya ditampilkan pada status sukses) */}
        {isSuccess && (
          <button
            type="button"
            onClick={handleDownload}
            aria-label="Unduh bukti Top Up"
            title="Unduh bukti Top Up (PNG)"
            className="w-[44px] h-[44px] rounded-xl border border-[#cbe1cc] bg-[#f1f8ed] hover:bg-[#e4f3de] text-[#1c6838] flex items-center justify-center transition-all cursor-pointer flex-shrink-0"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 19v2h16v-2" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};
