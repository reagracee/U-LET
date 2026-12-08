"use client";

import React, { useRef } from "react";
import { Check, Download, Layers, X } from "lucide-react";
import { BrandLogo, ProviderLogo } from "@/components/brand";
import { downloadReceiptAsPng } from "@/lib/receipt-download";
import { UnifiedMutationItem } from "../types";
import {
  formatCardDateParts,
  formatRupiahPlain,
} from "../utils/riwayat-pdf";

interface RiwayatReceiptModalProps {
  transaction: UnifiedMutationItem | null;
  onClose: () => void;
  onDownloaded?: (tx: UnifiedMutationItem) => void;
}

export const RiwayatReceiptModal: React.FC<RiwayatReceiptModalProps> = ({
  transaction,
  onClose,
  onDownloaded,
}) => {
  const receiptRef = useRef<HTMLDivElement>(null);

  if (!transaction) return null;

  const dateParts = formatCardDateParts(transaction.date);
  const formattedTimestamp = `${dateParts.day} ${dateParts.monthYear}, ${dateParts.time}`;

  const handleDownload = async () => {
    await downloadReceiptAsPng(
      receiptRef.current,
      `U-LET_Resi_${transaction.referenceCode}.png`,
      {
        title: `RESI ${transaction.type.toUpperCase()}`,
        amount: formatRupiahPlain(transaction.debit),
        date: formattedTimestamp,
        refNumber: transaction.referenceCode,
        status: "BERHASIL",
        details: [
          ...transaction.receiptDetails,
          ...transaction.breakdowns.map((b) => ({
            label: `Sumber (${b.providerName})`,
            value: formatRupiahPlain(b.amount),
          })),
        ],
      }
    );
    onDownloaded?.(transaction);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#022f3a]/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Resi Digital Transaksi"
      onClick={onClose}
    >
      <section
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[520px] max-h-[90vh] flex flex-col rounded-[24px] bg-white border border-[#dce8de] shadow-[0_24px_60px_rgba(2,47,58,0.24)] overflow-hidden animate-fadeIn"
      >
        <header className="shrink-0 flex items-center justify-between px-5 h-[58px] border-b border-[#e8f0e9] bg-white">
          <span className="font-heading text-[15px] font-extrabold text-[#022f3a]">
            Detail Resi Digital
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup resi"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#dce8de] text-[#022f3a] hover:bg-[#f2f7f3] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-5 bg-[#fafdfa]">
          <div
            ref={receiptRef}
            className="rounded-[20px] border border-[#dce8de] bg-white overflow-hidden shadow-[0_8px_24px_rgba(2,47,58,0.05)]"
          >
            {/* Brand & Amount Banner */}
            <div className="bg-gradient-to-br from-[#f2faee] via-[#eaf6e5] to-[#e2f1dc] px-5 pt-5 pb-4 text-center border-b border-[#e3efe1]">
              <div className="inline-flex items-center justify-center rounded-[12px] bg-white border border-[#e3ece2] px-4 py-1.5 mb-2 shadow-2xs">
                <BrandLogo
                  variant="default"
                  imgClassName="w-auto h-6 object-contain"
                />
              </div>

              <div className="text-[10px] font-extrabold tracking-[0.14em] text-[#557468] uppercase mb-3">
                BUKTI TRANSAKSI &amp; AUDIT LOG
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-[#cce4c7] px-3 py-1 text-[11px] font-extrabold text-[#009339] mb-2.5">
                <Check className="w-3.5 h-3.5 stroke-[2.8]" />
                <span>SNAP SETTLED</span>
              </div>

              <h3 className="font-heading text-[17px] font-bold text-[#022f3a] mb-1">
                {transaction.title}
              </h3>

              <div className="font-heading text-[26px] font-extrabold text-[#022f3a]">
                {formatRupiahPlain(transaction.debit)}
              </div>
              <div className="text-[12px] text-[#607b7e] mt-0.5">
                {formattedTimestamp}
              </div>
            </div>

            {/* Rincian Utama */}
            <div className="px-5 py-4 space-y-2.5 text-[13px] border-b border-dashed border-[#dce8de]">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[#698084]">ID Transaksi</span>
                <b className="font-mono font-bold text-[#022f3a] text-right">
                  {transaction.referenceCode}
                </b>
              </div>
              {transaction.receiptDetails.map((row) => (
                <div
                  key={row.label}
                  className="flex items-start justify-between gap-4"
                >
                  <span className="text-[#698084] shrink-0">{row.label}</span>
                  <b className="font-semibold text-[#022f3a] text-right">
                    {row.value}
                  </b>
                </div>
              ))}
            </div>

            {/* Rincian Pemotongan Saldo Multi-Wallet (BR-03) */}
            <div className="px-5 py-4 bg-[#fcfefd]">
              <div className="flex items-center gap-1.5 text-[11px] font-extrabold tracking-[0.07em] uppercase text-[#53716a] mb-3">
                <Layers className="w-3.5 h-3.5 text-[#009339]" />
                <span>
                  Rincian Sumber Dana{" "}
                  {transaction.isMultiSource ? "(Multi-Source Auto-Split)" : ""}
                </span>
              </div>

              <div className="space-y-2">
                {transaction.breakdowns.map((b, idx) => (
                  <div
                    key={`${b.providerCode}-${idx}`}
                    className="flex items-center justify-between gap-3 rounded-[12px] border border-[#e3ede4] bg-white px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <ProviderLogo
                        id={
                          b.providerCode === "ULET_MAIN"
                            ? "ulet"
                            : b.providerName.toLowerCase()
                        }
                        name={b.providerName}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <b className="block text-[13px] font-bold text-[#022f3a] truncate">
                          {b.providerName}
                        </b>
                        <small className="block font-mono text-[10.5px] text-[#758a8e] truncate">
                          Ref: {b.settlementRef}
                        </small>
                      </div>
                    </div>
                    <strong className="text-[13px] font-extrabold text-[#022f3a] shrink-0">
                      {formatRupiahPlain(b.amount)}
                    </strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <footer className="shrink-0 flex items-center gap-3 px-5 py-3.5 border-t border-[#e8f0e9] bg-white">
          <button
            type="button"
            onClick={handleDownload}
            className="flex-1 inline-flex items-center justify-center gap-2 rounded-[12px] bg-[#7ed957] hover:bg-[#6fcb47] text-[#022f3a] font-bold text-[14px] py-2.5 px-4 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Resi (.png)</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="rounded-[12px] border border-[#cde0cf] bg-white hover:bg-[#f4faf3] text-[#022f3a] font-bold text-[14px] py-2.5 px-4 transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </footer>
      </section>
    </div>
  );
};
