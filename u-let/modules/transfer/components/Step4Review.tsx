"use client";

import React, { useEffect, useState } from "react";
import { TransferFormData, MultiAllocationItem } from "../types";

interface Step4ReviewProps {
  formData: TransferFormData;
  paymentMethod: "SINGLE" | "MULTI_PAYMENT";
  singleSourceName: string;
  allocations: MultiAllocationItem[];
  onBack: () => void;
  onProceedToPin: () => void;
}

export const Step4Review: React.FC<Step4ReviewProps> = ({
  formData,
  paymentMethod,
  singleSourceName,
  allocations,
  onBack,
  onProceedToPin,
}) => {
  const formattedAmount = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(formData.amount);

  const selectedAllocations = allocations.filter((a) => a.selected && a.allocatedAmount > 0);

  const destinationLabel =
    formData.destinationType === "BANK"
      ? "Transfer Bank"
      : formData.destinationType === "EWALLET"
      ? "Transfer E-Wallet"
      : "Antar U-LET";

  const [nowFormatted, setNowFormatted] = useState<string>("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setNowFormatted(
        new Date().toLocaleString("id-ID", {
          dateStyle: "medium",
          timeStyle: "short",
          timeZone: "Asia/Jakarta",
        })
      );
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* In-flow Back Button */}
      <button
        type="button"
        onClick={onBack}
        className="page-back inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#dce9df] bg-[#f3f8f1] hover:bg-[#eaf5e5] text-xs font-bold text-[#276445] transition-all cursor-pointer mb-2"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="m15 18-6-6 6-6" />
        </svg>
        <span>Ubah Data / Sumber</span>
      </button>

      {/* Card Nominal Transaksi (WF 9 Step 4) */}
      <div className="review-amount w-full rounded-2xl bg-[#eaf6e5] border border-[#cfe7c8] p-5 text-center">
        <small className="block text-xs font-bold text-[#42705a] uppercase tracking-wide">
          NOMINAL TRANSAKSI
        </small>
        <strong className="block font-heading font-extrabold text-3xl sm:text-4xl text-[#009339] my-1">
          {formattedAmount}
        </strong>
        <span className="block text-[11px] text-[#6e8588]">{nowFormatted}</span>
      </div>

      {/* Card Rincian Transaksi */}
      <div className="transaction-summary bg-white border border-[#e1ebe4] rounded-2xl p-5 shadow-sm space-y-3">
        <h3 className="font-heading font-extrabold text-sm text-[#022f3a] border-b border-[#edf2ee] pb-2.5">
          Rincian Transaksi
        </h3>

        <div className="space-y-2.5 text-xs">
          <div className="flex justify-between py-1 border-b border-[#f3f6f3]">
            <span className="text-[#6e8588]">Jenis Transaksi</span>
            <b className="font-semibold text-[#022f3a]">{destinationLabel}</b>
          </div>

          <div className="flex justify-between py-1 border-b border-[#f3f6f3]">
            <span className="text-[#6e8588]">Tujuan</span>
            <b className="font-semibold text-[#022f3a]">{formData.provider || "U-LET"}</b>
          </div>

          <div className="flex justify-between py-1 border-b border-[#f3f6f3]">
            <span className="text-[#6e8588]">Nomor Tujuan</span>
            <b className="font-semibold text-[#022f3a]">{formData.targetNumber}</b>
          </div>

          <div className="flex justify-between py-1 border-b border-[#f3f6f3]">
            <span className="text-[#6e8588]">Nama Penerima</span>
            <b className="font-semibold text-[#009339]">{formData.recipientName || "Budi Santoso"}</b>
          </div>

          <div className="flex justify-between py-1 border-b border-[#f3f6f3]">
            <span className="text-[#6e8588]">Kategori Transaksi</span>
            <b className="font-semibold text-[#022f3a]">{formData.category}</b>
          </div>

          {formData.notes && (
            <div className="flex justify-between py-1 border-b border-[#f3f6f3]">
              <span className="text-[#6e8588]">Keterangan</span>
              <span className="text-[#022f3a] text-right italic font-medium">{formData.notes}</span>
            </div>
          )}

          {/* Sumber Dana (Indent if Multi-Payment: WF 9) */}
          <div className="pt-1">
            <div className="flex justify-between items-center mb-1.5">
              <span className="text-[#6e8588]">Sumber Dana</span>
              {paymentMethod === "SINGLE" && (
                <b className="font-semibold text-[#022f3a]">{singleSourceName}</b>
              )}
            </div>

            {paymentMethod === "MULTI_PAYMENT" && (
              <div className="space-y-1.5 pl-3 border-l-2 border-[#7ed957] my-2">
                {selectedAllocations.map((a) => (
                  <div key={a.sourceId} className="flex justify-between text-[11px]">
                    <span className="text-[#496568]">{a.sourceName}</span>
                    <b className="text-[#022f3a]">
                      {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(a.allocatedAmount)}
                    </b>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="footer-actions grid grid-cols-2 gap-3 pt-4 border-t border-[#edf2ee]">
        <button
          type="button"
          onClick={onBack}
          className="btn btn-outline py-3 px-4 rounded-xl border border-[#d6e7d0] bg-[#edf5e9] text-[#185b3e] text-xs font-bold hover:bg-[#e4efe0] transition-all cursor-pointer"
        >
          Kembali
        </button>
        <button
          type="button"
          onClick={onProceedToPin}
          className="btn btn-primary py-3 px-4 rounded-xl text-xs font-bold bg-[#7ed957] hover:bg-[#6ecb46] text-[#022f3a] shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
        >
          Lanjutkan
        </button>
      </div>
    </div>
  );
};
