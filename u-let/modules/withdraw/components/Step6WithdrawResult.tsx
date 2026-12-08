"use client";

import React from "react";
import { Check, X } from "lucide-react";
import { BrandLogo } from "@/components/brand";
import { downloadReceiptAsPng } from "@/lib/receipt-download";
import { WithdrawTransactionItem } from "../types";
import {
  formatWithdrawRupiah,
  formatWithdrawWibDateTime,
} from "../utils/withdraw-helpers";

interface Step6WithdrawResultProps {
  transaction: WithdrawTransactionItem;
  receiptRef: React.RefObject<HTMLDivElement | null>;
}

function buildSummaryRows(transaction: WithdrawTransactionItem) {
  return [
    { label: "Jenis Transaksi", value: "Withdraw U-LET" },
    { label: "Kategori Transaksi", value: "Lainnya" },
    { label: "Metode Penarikan", value: transaction.methodName },
    {
      label: "Nominal Penarikan",
      value: formatWithdrawRupiah(transaction.amount),
    },
    {
      label: "Biaya Admin",
      value:
        transaction.adminFee > 0
          ? formatWithdrawRupiah(transaction.adminFee)
          : "Rp0",
    },
    {
      label: "Total Penarikan",
      value: formatWithdrawRupiah(transaction.totalHeld),
      highlight: true,
    },
    { label: "Sumber Dana", value: "Saldo Utama U-LET" },
  ];
}

export async function triggerWithdrawReceiptDownload(
  element: HTMLElement | null,
  transaction: WithdrawTransactionItem
) {
  await downloadReceiptAsPng(
    element,
    `U-LET_Bukti_Withdraw_${transaction.referenceNumber}.png`,
    {
      title: "BUKTI TRANSAKSI WITHDRAW",
      amount: formatWithdrawRupiah(transaction.totalHeld),
      date: formatWithdrawWibDateTime(
        transaction.completedAt || transaction.createdAt
      ),
      refNumber: transaction.referenceNumber,
      status: transaction.status === "FAILED" ? "GAGAL" : "BERHASIL",
      details: buildSummaryRows(transaction).map((r) => ({
        label: r.label,
        value: r.value,
      })),
    }
  );
}

export const Step6WithdrawResult: React.FC<Step6WithdrawResultProps> = ({
  transaction,
  receiptRef,
}) => {
  const isSuccess = transaction.status === "SUCCESS";
  const rows = buildSummaryRows(transaction);

  return (
    <div className="max-w-[540px] mx-auto animate-fadeIn">
      <div
        ref={receiptRef}
        className="rounded-[24px] border border-[#dce8de] bg-white overflow-hidden shadow-[0_14px_36px_rgba(2,47,58,0.07)]"
      >
        {/* Header Brand */}
        <div className="bg-gradient-to-br from-[#f2faee] via-[#eaf6e5] to-[#e2f1dc] px-6 pt-6 pb-5 text-center border-b border-[#e3efe1]">
          <div className="inline-flex items-center justify-center rounded-[14px] bg-white border border-[#e3ece2] px-5 py-2 mb-2.5 shadow-sm">
            <BrandLogo variant="default" imgClassName="w-auto h-7 object-contain" />
          </div>
          <div className="text-[11px] font-extrabold tracking-[0.14em] text-[#557468] uppercase mb-4">
            BUKTI TRANSAKSI WITHDRAW
          </div>

          <div
            className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full shadow-sm ${
              isSuccess
                ? "bg-[#7ed957] text-[#022f3a]"
                : "bg-[#ef4444] text-white"
            }`}
          >
            {isSuccess ? (
              <Check className="w-6 h-6 stroke-[2.6]" />
            ) : (
              <X className="w-6 h-6 stroke-[2.6]" />
            )}
          </div>

          <h2 className="font-heading text-[20px] font-extrabold text-[#022f3a] mb-1.5">
            {isSuccess ? "Penarikan Berhasil" : "Withdraw Belum Berhasil"}
          </h2>

          <p className="text-[12.5px] text-[#5a7579] mb-3 max-w-[380px] mx-auto">
            {isSuccess
              ? "Konfirmasi pencairan telah diterima. Saldo penarikan sudah terpotong secara permanen."
              : "Transaksi Withdraw tidak berhasil diproses. Saldo Utama tidak terpotong."}
          </p>

          <div className="font-heading text-[28px] font-extrabold text-[#022f3a]">
            {formatWithdrawRupiah(transaction.totalHeld)}
          </div>
          <div className="text-[12px] text-[#607b7e] mt-1">
            {formatWithdrawWibDateTime(
              transaction.completedAt || transaction.createdAt
            )}
          </div>
        </div>

        {/* Dashed Divider */}
        <div className="px-6 py-2 bg-white">
          <div className="border-t-2 border-dashed border-[#dce8de]" />
        </div>

        {/* Detail Transaksi */}
        <div className="px-6 py-4 bg-white">
          <h3 className="text-[11.5px] font-extrabold tracking-[0.09em] text-[#53716a] uppercase mb-3">
            Detail Transaksi
          </h3>

          <div className="space-y-2.5 text-[13.5px]">
            {rows.map((row) => (
              <div
                key={row.label}
                className="flex items-start justify-between gap-4 py-1 border-b border-[#f2f6f2] last:border-b-0"
              >
                <span className="text-[#698084] shrink-0">{row.label}</span>
                <b
                  className={`text-right ${
                    row.highlight
                      ? "font-extrabold text-[#009339]"
                      : "font-semibold text-[#022f3a]"
                  }`}
                >
                  {row.value}
                </b>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom Reference Bar */}
        <div className="bg-[#f7fbf7] border-t border-[#e5efe5] px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 text-[12.5px]">
          <span className="text-[#5e777b]">
            {isSuccess
              ? "Terima kasih telah menggunakan U-LET"
              : "Status transaksi · Gagal"}
          </span>
          <b className="font-bold text-[#022f3a] tracking-wide">
            {transaction.referenceNumber}
          </b>
        </div>
      </div>
    </div>
  );
};
