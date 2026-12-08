"use client";

import React, { useMemo } from "react";
import { Check, Clock, Copy, History, Loader2 } from "lucide-react";
import { WithdrawTransactionItem } from "../types";
import {
  buildCode128Geometry,
  formatWithdrawCountdown,
  formatWithdrawRupiah,
  getWithdrawInstructions,
} from "../utils/withdraw-helpers";

interface Step5WithdrawCodeProps {
  transaction: WithdrawTransactionItem;
  remainingMs: number;
  isCheckingPartner: boolean;
  onCopyCode: () => void;
  onStartNewWithdraw: () => void;
  onSimulateExpire?: (partnerProcessing: boolean) => void;
}

export const Step5WithdrawCode: React.FC<Step5WithdrawCodeProps> = ({
  transaction,
  remainingMs,
  isCheckingPartner,
  onCopyCode,
  onStartNewWithdraw,
  onSimulateExpire,
}) => {
  const isPending = transaction.status === "PENDING" && !isCheckingPartner;
  const isRefunded =
    transaction.status === "EXPIRED" &&
    transaction.refundStatus === "REFUNDED";
  const isExpiredOrEnded = !isPending;
  const isWarning = isPending && remainingMs > 0 && remainingMs <= 5 * 60 * 1000;

  const barcode = useMemo(() => {
    if (!transaction.supportsBarcode) return null;
    return buildCode128Geometry(
      transaction.barcodeData || transaction.transactionCode
    );
  }, [
    transaction.supportsBarcode,
    transaction.barcodeData,
    transaction.transactionCode,
  ]);

  const instructions = getWithdrawInstructions(
    transaction.methodCode,
    transaction.methodName
  );

  // State 1 & State 2 Kedaluwarsa / Pemeriksaan Mitra (WF 23 Step 6B)
  if (isCheckingPartner) {
    return (
      <div className="max-w-[580px] mx-auto animate-fadeIn">
        <div className="rounded-[24px] border border-[#dce8de] bg-white px-6 py-10 text-center shadow-[0_10px_28px_rgba(2,47,58,0.05)]">
          <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#fff8e4] text-[#b7791f]">
            <Loader2 className="w-7 h-7 animate-spin" />
          </div>
          <h2 className="font-raleway text-[21px] font-bold text-[#022f3a] mb-2">
            Memeriksa Status Mitra
          </h2>
          <p className="text-[13.5px] leading-relaxed text-[#5c7579] max-w-[420px] mx-auto mb-5">
            Kode telah kedaluwarsa. Sistem sedang memastikan transaksi tidak
            sedang diproses sebelum mengembalikan dana.
          </p>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#f4f8f4] border border-[#dce8de] px-4 py-2 text-[12.5px] font-semibold text-[#45685a]">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[#009339]" />
            <span>Memverifikasi status penarikan</span>
          </span>
        </div>
      </div>
    );
  }

  if (isRefunded) {
    return (
      <div className="max-w-[580px] mx-auto animate-fadeIn">
        <div className="rounded-[24px] border border-[#dce8de] bg-white px-6 py-9 text-center shadow-[0_10px_28px_rgba(2,47,58,0.05)]">
          <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-full bg-[#e8f4f2] text-[#022f3a] border border-[#c7e0dc]">
            <History className="w-7 h-7" />
          </div>
          <h2 className="font-raleway text-[21px] font-bold text-[#022f3a] mb-2">
            Kode Penarikan Kedaluwarsa
          </h2>
          <p className="text-[13.5px] leading-relaxed text-[#5c7579] max-w-[430px] mx-auto mb-5">
            Penggunaan kode tidak terkonfirmasi. Dana telah dikembalikan ke
            Saldo Utama U-LET.
          </p>

          <div className="rounded-[18px] border border-[#cce4c7] bg-[#f2faee] px-5 py-4 mb-5">
            <small className="block text-[11px] font-bold uppercase tracking-[0.07em] text-[#456d5c] mb-1">
              Dana Dikembalikan
            </small>
            <strong className="font-raleway text-[28px] font-extrabold text-[#009339]">
              +{formatWithdrawRupiah(transaction.totalHeld)}
            </strong>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-left rounded-[16px] border border-[#e6efe7] bg-[#fafdfa] p-4 text-[12.5px]">
            <div>
              <small className="block text-[#6a8185] mb-1">Status Kode</small>
              <span className="inline-flex rounded-full bg-[#f3f5f4] border border-[#dde4e0] px-2.5 py-0.5 text-[11px] font-bold text-[#617477]">
                EXPIRED
              </span>
            </div>
            <div>
              <small className="block text-[#6a8185] mb-1">Status Dana</small>
              <span className="inline-flex rounded-full bg-[#e8f7e4] border border-[#c8e8c1] px-2.5 py-0.5 text-[11px] font-bold text-[#009339]">
                REFUNDED
              </span>
            </div>
            <div>
              <small className="block text-[#6a8185] mb-1">Metode</small>
              <b className="text-[#022f3a] font-bold">
                {transaction.methodName}
              </b>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[600px] mx-auto space-y-4 animate-fadeIn">
      {/* Header Status */}
      <div className="flex items-center justify-between">
        <h2 className="font-raleway text-[21px] font-bold text-[#022f3a]">
          Kode Penarikan
        </h2>
        <span className="inline-flex items-center rounded-full border border-[#f4e0a8] bg-[#fff8e4] px-3 py-1 text-[11px] font-extrabold tracking-[0.06em] text-[#b7791f]">
          PENDING
        </span>
      </div>

      {/* Main Code & Barcode Card */}
      <section className="rounded-[22px] border border-[#dce8de] bg-white p-5 sm:p-6 shadow-[0_10px_28px_rgba(2,47,58,0.05)] space-y-4">
        {transaction.supportsBarcode && barcode ? (
          <>
            {/* Barcode Code 128 di atas Kode Transaksi (BR-03) */}
            <div className="relative rounded-[16px] border border-[#dde8df] bg-white p-4 text-center">
              <div className="mx-auto max-w-[380px] overflow-hidden">
                <svg
                  viewBox={`0 0 ${barcode.viewBoxWidth} ${barcode.viewBoxHeight}`}
                  preserveAspectRatio="none"
                  role="img"
                  aria-label={`Barcode Code 128 untuk kode ${transaction.transactionCode}`}
                  className="w-full h-[76px]"
                >
                  <rect
                    width={barcode.viewBoxWidth}
                    height={barcode.viewBoxHeight}
                    fill="#ffffff"
                  />
                  <g fill="#022f3a">
                    {barcode.bars.map((bar, idx) => (
                      <rect
                        key={idx}
                        x={bar.x}
                        y={4}
                        width={bar.width}
                        height={58}
                      />
                    ))}
                  </g>
                </svg>
              </div>
              <p className="text-[12px] font-medium text-[#647d81] mt-1.5">
                Barcode Code 128 · Tunjukkan ke kasir
              </p>
              {isExpiredOrEnded && (
                <span className="inline-block mt-2 rounded-full bg-[#fdecec] px-3 py-0.5 text-[11px] font-bold text-[#c53030]">
                  KODE TIDAK BERLAKU
                </span>
              )}
            </div>

            {/* Teks Kode Transaksi + Salin */}
            <div className="text-center">
              <div className="inline-flex items-center justify-center gap-2.5">
                <strong className="font-mono text-[22px] sm:text-[24px] font-extrabold tracking-[0.08em] text-[#022f3a]">
                  {transaction.transactionCode}
                </strong>
                <button
                  type="button"
                  onClick={onCopyCode}
                  disabled={isExpiredOrEnded}
                  aria-label="Salin kode transaksi"
                  title="Salin kode"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d6e4d9] bg-[#f7fbf7] text-[#022f3a] hover:bg-[#ebf8e6] hover:border-[#7ed957] transition-colors cursor-pointer disabled:opacity-45"
                >
                  <Copy className="w-4 h-4" />
                </button>
              </div>
              <div className="text-[12px] text-[#6d8387] mt-1">
                Kode Transaksi
              </div>
            </div>
          </>
        ) : (
          /* ATM Bank: Kode Tarik Tunai Tanpa Kartu (Tanpa Barcode) */
          <div className="rounded-[18px] border-2 border-dashed border-[#c7dbca] bg-[#f8fcf7] px-5 py-6 text-center">
            <span className="block text-[12px] font-bold uppercase tracking-[0.06em] text-[#456d5c] mb-2">
              Kode Tarik Tunai Tanpa Kartu
            </span>
            <div className="inline-flex flex-wrap items-center justify-center gap-3">
              <strong className="font-mono text-[24px] sm:text-[28px] font-extrabold tracking-[0.12em] text-[#022f3a]">
                {transaction.transactionCode}
              </strong>
              <button
                type="button"
                onClick={onCopyCode}
                disabled={isExpiredOrEnded}
                aria-label="Salin kode transaksi"
                title="Salin kode"
                className="inline-flex h-9 w-9 items-center justify-center rounded-xl border border-[#cfe0d2] bg-white text-[#022f3a] hover:bg-[#ebf8e6] hover:border-[#7ed957] transition-colors cursor-pointer disabled:opacity-45"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Strip Informasi Transaksi */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 rounded-[16px] bg-[#f7fbf7] border border-[#e5efe6] p-3.5 text-[13px]">
          <div>
            <span className="block text-[11.5px] text-[#6a8185]">Nominal</span>
            <strong className="font-bold text-[#022f3a]">
              {formatWithdrawRupiah(transaction.amount)}
            </strong>
          </div>
          <div>
            <span className="block text-[11.5px] text-[#6a8185]">Metode</span>
            <strong className="font-bold text-[#022f3a]">
              {transaction.methodName}
            </strong>
          </div>
          <div className="col-span-2 sm:col-span-1">
            <span className="block text-[11.5px] text-[#6a8185]">
              Masa berlaku
            </span>
            <strong className="font-bold text-[#022f3a]">1 jam</strong>
          </div>
        </div>

        {/* Countdown Timer */}
        <div className="flex items-center justify-between rounded-[14px] border border-[#dce8de] bg-white px-4 py-3">
          <span className="inline-flex items-center gap-2 text-[13px] font-medium text-[#55716c]">
            <Clock className="w-4 h-4 text-[#009339]" />
            <span>Kode berlaku selama</span>
          </span>
          <strong
            className={`font-mono text-[18px] font-extrabold tracking-wider ${
              isWarning ? "text-[#b36a3a]" : "text-[#022f3a]"
            }`}
          >
            {formatWithdrawCountdown(remainingMs)}
          </strong>
        </div>
      </section>

      {/* Cara Mencairkan Dana */}
      <section className="rounded-[20px] border border-[#dce8de] bg-white p-5 shadow-[0_6px_18px_rgba(2,47,58,0.03)]">
        <h3 className="font-raleway text-[14.5px] font-bold text-[#022f3a] mb-3">
          Cara mencairkan dana
        </h3>
        <ol className="space-y-2.5 text-[13.5px] text-[#455e62]">
          {instructions.map((stepText, idx) => (
            <li key={idx} className="flex items-start gap-3">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#ebf8e6] text-[#009339] text-[12px] font-extrabold shrink-0">
                {idx + 1}
              </span>
              <span className="pt-0.5 leading-relaxed">{stepText}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* Aksi Tambahan: Withdraw Baru & Simulasi Kedaluwarsa (QA) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[12px]">
        <button
          type="button"
          onClick={onStartNewWithdraw}
          className="inline-flex items-center gap-1 font-semibold text-[#009339] hover:underline cursor-pointer"
        >
          <Check className="w-3.5 h-3.5" />
          <span>Buat Withdraw Baru</span>
        </button>

        {onSimulateExpire && (
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onSimulateExpire(false)}
              className="text-[#698084] hover:text-[#022f3a] underline cursor-pointer"
            >
              Simulasikan Kedaluwarsa (Auto-Refund)
            </button>
            <button
              type="button"
              onClick={() => onSimulateExpire(true)}
              className="text-[#698084] hover:text-[#022f3a] underline cursor-pointer"
            >
              Simulasikan Diproses Mitra
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
