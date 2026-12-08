"use client";

import React, { useEffect } from "react";
import { CheckCircle2 } from "lucide-react";

interface ReportConfirmationModalProps {
  isOpen: boolean;
  ticketNumber: string | null;
  onAcknowledge: () => void;
}

export const ReportConfirmationModal: React.FC<
  ReportConfirmationModalProps
> = ({ isOpen, ticketNumber, onAcknowledge }) => {
  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#022f3a]/55 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reportConfirmTitle"
    >
      <section className="w-full max-w-[480px] rounded-[24px] bg-white border border-[#dce8de] shadow-[0_24px_60px_rgba(2,47,58,0.24)] p-6 sm:p-7 animate-fadeIn">
        <div className="mb-4">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#ebf8e6] text-[#009339] mb-4">
            <CheckCircle2 className="w-6 h-6" />
          </span>

          <span className="block text-[10.5px] font-extrabold tracking-[0.11em] uppercase text-[#009339] mb-1">
            LAPORAN DEMO
          </span>

          <h2
            id="reportConfirmTitle"
            className="font-heading text-[21px] font-extrabold text-[#022f3a] mb-2.5"
          >
            Maaf atas ketidaknyamananmu.
          </h2>

          <p className="text-[13.5px] leading-relaxed text-[#556f73]">
            Laporan demo kamu akan diproses paling lama{" "}
            <strong className="font-bold text-[#009339]">
              1 minggu setelah pengiriman
            </strong>
            . Kami mohon maaf atas ketidaknyamanan yang kamu alami. Terima kasih
            sudah menyampaikan kendalamu kepada tim U-LET.
          </p>

          {ticketNumber && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-[#d6e8d5] bg-[#f4faf2] px-3 py-1 text-[11.5px] font-semibold text-[#45685a]">
              <span>Nomor Tiket:</span>
              <b className="font-mono text-[#022f3a]">{ticketNumber}</b>
            </div>
          )}
        </div>

        <button
          type="button"
          autoFocus
          onClick={onAcknowledge}
          className="w-full rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] active:scale-[0.99] text-[#022f3a] font-bold text-[14.5px] py-3.5 px-5 transition-all cursor-pointer"
        >
          Saya mengerti!
        </button>
      </section>
    </div>
  );
};
