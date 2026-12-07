"use client";

import React from "react";
import { Check, Clock, Copy, X, Zap } from "lucide-react";
import { BrandLogo } from "@/components/brand";
import { downloadReceiptAsPng } from "@/lib/receipt-download";
import { PlnTransactionReceipt } from "../types";
import {
  formatKwh,
  formatPlnMoney,
  formatPlnRupiah,
  formatPlnWibDateTime,
} from "../utils/pln-helpers";

interface Step7PlnResultProps {
  receipt: PlnTransactionReceipt;
  receiptRef: React.RefObject<HTMLDivElement | null>;
  onCopyToken: (rawDigits: string) => void;
}

function buildDetailRows(receipt: PlnTransactionReceipt) {
  const rows: { label: string; value: string; mono?: boolean }[] = [
    { label: "Jenis Transaksi", value: receipt.serviceLabel },
    { label: "Kategori Transaksi", value: receipt.category },
    { label: "Nama Pelanggan", value: receipt.customerName },
    { label: "IDPEL", value: receipt.idpel, mono: true },
    { label: "Nomor Meter", value: receipt.meterNumber, mono: true },
  ];

  if (receipt.serviceType === "TOKEN") {
    rows.push(
      { label: "Golongan Tarif", value: receipt.tariffLabel },
      { label: "Nominal Token", value: formatPlnRupiah(receipt.nominalPokok) },
      { label: "Jumlah kWh", value: formatKwh(receipt.kwhReceived || 0) }
    );
  } else if (receipt.serviceType === "POSTPAID") {
    rows.push(
      { label: "Golongan Tarif", value: receipt.tariffLabel },
      { label: "Periode Tagihan", value: receipt.periodeTagihan || "-" },
      {
        label: "Pemakaian Listrik",
        value: `${new Intl.NumberFormat("id-ID").format(
          receipt.pemakaianKwh || 0
        )} kWh`,
      },
      {
        label: "Total Tagihan PLN",
        value: formatPlnMoney(receipt.nominalPokok),
      }
    );
  } else {
    rows.push(
      {
        label: "Nomor Registrasi",
        value: receipt.registrationNumber || "-",
        mono: true,
      },
      { label: "Jenis Layanan", value: receipt.nontaglisServiceLabel || "-" },
      {
        label: "Rincian Layanan",
        value: receipt.nontaglisServiceDetail || "-",
      },
      {
        label: "Biaya Layanan PLN",
        value: formatPlnRupiah(receipt.nominalPokok),
      }
    );
  }

  rows.push({
    label: "Biaya Admin",
    value: formatPlnRupiah(receipt.biayaAdmin),
  });

  return rows;
}

export async function triggerPlnReceiptDownload(
  element: HTMLElement | null,
  receipt: PlnTransactionReceipt
) {
  const detailRows = buildDetailRows(receipt).map((r) => ({
    label: r.label,
    value: r.value,
  }));
  detailRows.push(
    { label: "Total Pembayaran", value: formatPlnMoney(receipt.totalPayment) },
    { label: "Sumber Dana", value: receipt.sourceName }
  );
  if (receipt.status === "SUCCESS" && receipt.stroomToken) {
    detailRows.push({ label: "Stroom Token", value: receipt.stroomToken });
  }

  await downloadReceiptAsPng(
    element,
    `bukti-pln-${receipt.referenceNumber}.png`,
    {
      title: "BUKTI PEMBAYARAN PLN",
      amount: formatPlnMoney(receipt.totalPayment),
      date: formatPlnWibDateTime(receipt.completedAt || receipt.transactionAt),
      refNumber: receipt.referenceNumber,
      status: receipt.status === "FAILED" ? "GAGAL" : "BERHASIL",
      details: detailRows,
    }
  );
}

export const Step7PlnResult: React.FC<Step7PlnResultProps> = ({
  receipt,
  receiptRef,
  onCopyToken,
}) => {
  const isSuccess = receipt.status === "SUCCESS";
  const isPending = receipt.status === "PENDING";

  const statusTitle = isSuccess
    ? "Pembayaran PLN Berhasil"
    : isPending
    ? "Transaksi Sedang Diproses"
    : "Pembayaran PLN Belum Berhasil";

  const statusFooterLabel = isSuccess
    ? "Terima kasih telah menggunakan U-LET"
    : isPending
    ? "Status transaksi · Pending"
    : "Status transaksi · Gagal";

  const rows = buildDetailRows(receipt);

  return (
    <div className="max-w-[560px] mx-auto space-y-4">
      {/* Wrapper screenshot PNG (termasuk Stroom Token bila Prabayar SUCCESS) */}
      <div ref={receiptRef} className="space-y-4 bg-transparent">
        <section className="rounded-[17px] border border-[#e0eae2] bg-white px-5 py-5 sm:px-6 shadow-[0_8px_22px_rgba(2,47,58,0.06)] overflow-hidden">
          {/* Header Brand U-LET */}
          <div className="mx-auto mb-2.5 w-fit px-4 py-2 rounded-xl bg-white border border-[#eef3ef] shadow-2xs flex items-center justify-center">
            <BrandLogo variant="default" className="w-auto h-7 object-contain" />
          </div>

          <p className="text-center text-[10px] font-extrabold tracking-[0.16em] text-[#668176] uppercase mb-3.5">
            BUKTI PEMBAYARAN PLN
          </p>

          {/* Status Icon */}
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
            {formatPlnMoney(receipt.totalPayment)}
          </div>

          <p className="text-center text-[11px] text-[#7a8f86] mb-3">
            {formatPlnWibDateTime(receipt.completedAt || receipt.transactionAt)}
          </p>

          {!isSuccess && (
            <p
              className={`mb-3 px-3 py-2.5 rounded-xl text-center text-[11px] font-medium leading-relaxed ${
                isPending
                  ? "bg-[#fff8e9] text-[#94701f]"
                  : "bg-[#fff3f2] text-[#b74b48]"
              }`}
            >
              {receipt.statusMessage}
            </p>
          )}

          {/* Divider putus-putus sesuai WF 18 */}
          <div className="border-t border-dashed border-[#dce7df] my-3.5" />

          {/* Detail Transaksi */}
          <h3 className="text-xs font-heading font-extrabold text-[#143f44] mb-1.5">
            Detail Transaksi
          </h3>

          <div className="divide-y divide-[#f0f4f1] text-[11px]">
            {rows.map((row) => (
              <div
                key={row.label}
                className="grid grid-cols-[0.9fr_1.1fr] gap-3 py-2 items-start"
              >
                <span className="text-[#81938b]">{row.label}</span>
                <strong
                  className={`text-right font-semibold text-[#1b4649] break-words ${
                    row.mono ? "font-mono break-all" : ""
                  }`}
                >
                  {row.value}
                </strong>
              </div>
            ))}

            <div className="grid grid-cols-[0.9fr_1.1fr] gap-3 py-2.5 bg-[#f2f9ef] -mx-5 px-5 sm:-mx-6 sm:px-6">
              <span className="font-bold text-[#316f43]">Total Pembayaran</span>
              <strong className="text-right text-[13px] font-heading font-extrabold text-[#00873a]">
                {formatPlnMoney(receipt.totalPayment)}
              </strong>
            </div>

            <div className="grid grid-cols-[0.9fr_1.1fr] gap-3 py-2.5">
              <span className="text-[#81938b]">Sumber Dana</span>
              <strong className="text-right font-semibold text-[#1b4649]">
                {receipt.sourceName}
              </strong>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-[#edf2ee] flex flex-col sm:flex-row items-center justify-between gap-1 text-[10px]">
            <span className="text-[#7c9088]">{statusFooterLabel}</span>
            <b className="font-mono text-[#365f53] tracking-wide break-all">
              {receipt.referenceNumber}
            </b>
          </div>
        </section>

        {/* Card Stroom Token: HANYA ditampilkan jika Prabayar (TOKEN) & SUCCESS */}
        {isSuccess && receipt.serviceType === "TOKEN" && receipt.stroomToken && (
          <section
            aria-label="Stroom Token PLN"
            className="rounded-[17px] border border-[#dcebd7] bg-gradient-to-br from-[#f5fbf1] to-[#edf8e8] p-5 shadow-[0_7px_18px_rgba(30,105,49,0.055)]"
          >
            <div className="flex items-center gap-2.5 mb-3.5">
              <span className="w-8.5 h-8.5 rounded-xl bg-[#dff0d8] text-[#218047] grid place-items-center shrink-0">
                <Zap className="w-4.5 h-4.5" strokeWidth={2} />
              </span>
              <div>
                <b className="block text-[13px] font-heading font-extrabold text-[#184d37]">
                  Stroom Token
                </b>
                <small className="block text-[10px] text-[#6e8776]">
                  Masukkan nomor ini ke meter listrik
                </small>
              </div>
            </div>

            <strong className="block py-3.5 px-3 border border-dashed border-[#bcd8b4] rounded-xl bg-white/80 text-[#153f34] font-mono font-extrabold text-base sm:text-xl tracking-[0.06em] text-center break-all select-all">
              {receipt.stroomToken}
            </strong>

            <button
              type="button"
              onClick={() =>
                onCopyToken(receipt.stroomToken!.replace(/\s+/g, ""))
              }
              className="no-download mt-3 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#cfe4c8] bg-white text-[#267747] text-[11px] font-bold hover:bg-[#f9fff6] hover:border-[#a8d59d] active:scale-[0.97] transition"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Salin Token</span>
            </button>
          </section>
        )}
      </div>
    </div>
  );
};
