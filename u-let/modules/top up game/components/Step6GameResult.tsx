"use client";

import React from "react";
import { Check, Clock, X } from "lucide-react";
import { BrandLogo } from "@/components/brand";
import { GameTransactionReceipt } from "../types";
import { formatRupiah, formatWibDateTime } from "../utils/game-validators";
import { downloadReceiptAsPng } from "@/lib/receipt-download";

interface Step6GameResultProps {
  receipt: GameTransactionReceipt;
  receiptRef: React.RefObject<HTMLDivElement | null>;
}

export async function triggerGameReceiptDownload(
  element: HTMLElement | null,
  receipt: GameTransactionReceipt
) {
  await downloadReceiptAsPng(
    element,
    `bukti-topup-game-${receipt.referenceNumber}.png`,
    {
      title: "BUKTI TOP UP GAME",
      amount: formatRupiah(receipt.totalPayment),
      date: formatWibDateTime(receipt.completedAt || receipt.transactionAt),
      refNumber: receipt.referenceNumber,
      status: receipt.status === "FAILED" ? "GAGAL" : "BERHASIL",
      details: [
        { label: "Jenis Transaksi", value: "Top Up Game" },
        { label: "Game", value: receipt.gameName },
        {
          label: "Detail akun",
          value: receipt.accountDetails
            .map((a) => `${a.label}: ${a.value}`)
            .join(" · "),
        },
        { label: "Kategori Transaksi", value: receipt.category },
        { label: "Produk", value: receipt.productName },
        { label: "Rincian Produk", value: receipt.productDetail },
        { label: "Harga Produk", value: formatRupiah(receipt.hargaProduk) },
        { label: "Biaya Admin", value: formatRupiah(receipt.biayaAdmin) },
        { label: "Total Pembayaran", value: formatRupiah(receipt.totalPayment) },
        { label: "Sumber Dana", value: receipt.sourceName },
      ],
    }
  );
}

export const Step6GameResult: React.FC<Step6GameResultProps> = ({
  receipt,
  receiptRef,
}) => {
  const isSuccess = receipt.status === "SUCCESS";
  const isPending = receipt.status === "PENDING";

  const statusTitle = isSuccess
    ? "Top Up Game Berhasil"
    : isPending
    ? "Transaksi Sedang Diproses"
    : "Top Up Game Belum Berhasil";

  const statusFooterLabel = isSuccess
    ? "Terima kasih telah menggunakan U-LET"
    : isPending
    ? "Status transaksi · Pending"
    : "Status transaksi · Gagal";

  return (
    <div className="max-w-[530px] mx-auto">
      <div
        ref={receiptRef}
        className="rounded-[17px] border border-[#e0eae2] bg-white px-5 py-5 sm:px-6 shadow-[0_8px_22px_rgba(2,47,58,0.06)] overflow-hidden"
      >
        {/* Header Brand U-LET */}
        <div className="mx-auto mb-2.5 w-fit px-4 py-2 rounded-xl bg-white border border-[#eef3ef] shadow-2xs flex items-center justify-center">
          <BrandLogo variant="default" className="w-auto h-7 object-contain" />
        </div>

        <p className="text-center text-[10px] font-extrabold tracking-[0.16em] text-[#668176] uppercase mb-3.5">
          BUKTI TOP UP GAME
        </p>

        {/* Ikon Status */}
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

        <h2 className="text-center text-[19px] font-heading font-extrabold text-[#143f44]">
          {statusTitle}
        </h2>

        <div
          className={`text-center text-[29px] font-heading font-extrabold tracking-tight my-1.5 ${
            isSuccess
              ? "text-[#13864a]"
              : isPending
              ? "text-[#9b761b]"
              : "text-[#cb4b4b]"
          }`}
        >
          {formatRupiah(receipt.totalPayment)}
        </div>

        <p className="text-center text-[11px] text-[#7a8f86] mb-3.5">
          {formatWibDateTime(receipt.completedAt || receipt.transactionAt)}
        </p>

        <div className="h-px bg-[#e8efea] my-3.5" />

        {/* 10 Baris Rincian Struk sesuai WF 17 */}
        <div className="divide-y divide-[#f0f4f1] text-[11px]">
          <div className="grid grid-cols-[0.9fr_1.1fr] gap-3 py-2">
            <span className="text-[#81938b]">Jenis Transaksi</span>
            <strong className="text-right font-semibold text-[#1b4649]">
              Top Up Game
            </strong>
          </div>

          <div className="grid grid-cols-[0.9fr_1.1fr] gap-3 py-2">
            <span className="text-[#81938b]">Game</span>
            <strong className="text-right font-semibold text-[#1b4649]">
              {receipt.gameName}
            </strong>
          </div>

          <div className="grid grid-cols-[0.9fr_1.1fr] gap-3 py-2 items-start">
            <span className="text-[#81938b]">Detail akun</span>
            <div className="text-right font-semibold text-[#1b4649] flex flex-col gap-0.5 break-words">
              {receipt.accountDetails.map((entry) => (
                <span key={entry.key}>
                  {entry.label}: {entry.value}
                </span>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-[0.9fr_1.1fr] gap-3 py-2">
            <span className="text-[#81938b]">Kategori Transaksi</span>
            <strong className="text-right font-semibold text-[#1b4649]">
              {receipt.category}
            </strong>
          </div>

          <div className="grid grid-cols-[0.9fr_1.1fr] gap-3 py-2">
            <span className="text-[#81938b]">Produk</span>
            <strong className="text-right font-semibold text-[#1b4649] break-words">
              {receipt.productName}
            </strong>
          </div>

          <div className="grid grid-cols-[0.9fr_1.1fr] gap-3 py-2">
            <span className="text-[#81938b]">Rincian Produk</span>
            <strong className="text-right font-semibold text-[#1b4649] break-words">
              {receipt.productDetail}
            </strong>
          </div>

          <div className="grid grid-cols-[0.9fr_1.1fr] gap-3 py-2">
            <span className="text-[#81938b]">Harga Produk</span>
            <strong className="text-right font-semibold text-[#1b4649]">
              {formatRupiah(receipt.hargaProduk)}
            </strong>
          </div>

          <div className="grid grid-cols-[0.9fr_1.1fr] gap-3 py-2">
            <span className="text-[#81938b]">Biaya Admin</span>
            <strong className="text-right font-semibold text-[#1b4649]">
              {formatRupiah(receipt.biayaAdmin)}
            </strong>
          </div>

          <div className="grid grid-cols-[0.9fr_1.1fr] gap-3 py-2.5">
            <span className="font-bold text-[#316f43]">Total Pembayaran</span>
            <strong className="text-right text-[13px] font-heading font-extrabold text-[#009339]">
              {formatRupiah(receipt.totalPayment)}
            </strong>
          </div>

          <div className="grid grid-cols-[0.9fr_1.1fr] gap-3 py-2">
            <span className="text-[#81938b]">Sumber Dana</span>
            <strong className="text-right font-semibold text-[#1b4649]">
              {receipt.sourceName}
            </strong>
          </div>
        </div>

        {/* Status Note */}
        <p
          className={`mt-3 px-3 py-2.5 rounded-xl text-center text-[11px] font-medium leading-relaxed ${
            isSuccess
              ? "bg-[#f2f8f0] text-[#456d57]"
              : isPending
              ? "bg-[#fff8e9] text-[#94701f]"
              : "bg-[#fff3f2] text-[#b74b48]"
          }`}
        >
          {receipt.refundMessage}
        </p>

        {/* Footer & Kode Referensi */}
        <p className="text-center text-[10px] text-[#7c9088] mt-3.5">
          {statusFooterLabel}
        </p>
        <p className="text-center text-[11px] font-bold text-[#456b60] mt-1 tracking-wide break-all">
          Ref: {receipt.referenceNumber}
        </p>
      </div>
    </div>
  );
};
