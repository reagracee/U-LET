"use client";

import React, { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  CheckCircle2,
  XCircle,
  Download,
  RotateCcw,
  Check,
  ShieldAlert,
  ShieldCheck,
  PieChart,
} from "lucide-react";
import { QrisTransactionResult } from "../types";
import { BrandLogo } from "@/components/brand/BrandLogo";
import { downloadReceiptAsPng } from "@/lib/receipt-download";

interface QrisStep4ReceiptProps {
  result: QrisTransactionResult;
  onRetry: () => void;
}

export function QrisStep4Receipt({ result, onRetry }: QrisStep4ReceiptProps) {
  const router = useRouter();
  const receiptRef = useRef<HTMLDivElement>(null);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const isSuccess = result.statusSettlementSnap === "SETTLED";

  const handleDownload = async () => {
    try {
      await downloadReceiptAsPng(
        receiptRef.current,
        `bukti-qris-${result.kodeTransaksiUnik || Date.now()}.png`,
        {
          title: "Bukti Pembayaran QRIS",
          amount: `Rp${result.totalBayarAkhir.toLocaleString("id-ID")}`,
          date:
            new Date(result.waktuTransaksi).toLocaleString("id-ID", {
              timeZone: "Asia/Jakarta",
            }) + " WIB",
          refNumber: result.kodeTransaksiUnik,
          status: isSuccess ? "BERHASIL" : "GAGAL",
          details: [
            { label: "Merchant", value: result.namaMerchant },
            { label: "NMID", value: result.nmidMerchant },
            { label: "Kategori", value: result.kategoriTransaksi },
            {
              label: "Total Tagihan",
              value: `Rp${result.totalTagihan.toLocaleString("id-ID")}`,
            },
            {
              label: "Diskon Promo",
              value: `-Rp${result.totalDiskonPromo.toLocaleString("id-ID")}`,
            },
          ],
        }
      );

      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error("Gagal mendownload receipt PNG:", err);
    }
  };

  const handleFinish = () => {
    router.push("/dashboard");
  };

  return (
    <div className="space-y-4">
      {/* RECEIPT CARD CONTAINER (Bersih tanpa outer warna agar hasil PNG bersih) */}
      <div
        ref={receiptRef}
        className="mx-auto max-w-md overflow-hidden rounded-3xl border border-[#dce8e0] bg-white p-5 shadow-lg shadow-[#022f3a]/5 sm:p-6"
      >
        <div className="flex flex-col items-center justify-center border-b border-dashed border-[#dce8e0] pb-4 text-center">
          <div className="rounded-xl border border-[#e5efe3] bg-white p-2 shadow-2xs">
            <BrandLogo />
          </div>
          <span className="mt-2 text-[10px] font-extrabold tracking-widest text-[#71858a]">
            BUKTI PEMBAYARAN QRIS
          </span>

          <div className="mt-3 flex flex-col items-center">
            {isSuccess ? (
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#e5f7de] text-[#009339]">
                <CheckCircle2 className="h-7 w-7" />
              </div>
            ) : (
              <div className="grid h-12 w-12 place-items-center rounded-2xl bg-[#fff0ef] text-[#e75d58]">
                <XCircle className="h-7 w-7" />
              </div>
            )}

            <h3
              className={`mt-2 font-heading text-lg font-bold ${
                isSuccess ? "text-[#022f3a]" : "text-[#b5423d]"
              }`}
            >
              {isSuccess
                ? "Pembayaran berhasil"
                : "Pembayaran belum berhasil"}
            </h3>

            <div className="mt-1">
              {isSuccess ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#edf8e9] px-2.5 py-0.5 text-[10px] font-extrabold text-[#1a7437]">
                  <ShieldCheck className="h-3 w-3 text-[#009339]" />
                  SNAP SETTLED 🔒
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#fff0ef] px-2.5 py-0.5 text-[10px] font-extrabold text-[#b5423d]">
                  <ShieldAlert className="h-3 w-3" />
                  ATOMIC ROLLBACK 100% ↩
                </span>
              )}
            </div>

            <div
              className={`mt-2 font-heading text-2xl font-black ${
                isSuccess ? "text-[#022f3a]" : "text-[#b5423d]"
              }`}
            >
              Rp{result.totalBayarAkhir.toLocaleString("id-ID")}
            </div>

            <div className="mt-1 text-[11px] text-[#81928d]">
              {new Date(result.waktuTransaksi).toLocaleString("id-ID", {
                dateStyle: "medium",
                timeStyle: "short",
                timeZone: "Asia/Jakarta",
              })}{" "}
              WIB
            </div>
          </div>
        </div>

        {/* Receipt Details Body */}
        <div className="space-y-2 py-4 text-xs">
          <div className="flex justify-between">
            <span className="text-[#71858a]">Jenis Transaksi</span>
            <span className="font-bold text-[#022f3a]">Pembayaran QRIS</span>
          </div>

          <div className="flex justify-between">
            <span className="text-[#71858a]">Nama Merchant</span>
            <span className="font-bold text-[#022f3a]">
              {result.namaMerchant}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-[#71858a]">NMID</span>
            <span className="font-mono text-[11px] font-semibold text-[#022f3a]">
              {result.nmidMerchant}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-[#71858a]">Kategori</span>
            <span className="rounded-md bg-[#edf8e9] px-2 py-0.5 text-[10px] font-bold text-[#1a7437]">
              {result.kategoriTransaksi}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-[#71858a]">Nominal Tagihan</span>
            <span className="font-semibold text-[#022f3a]">
              Rp{result.totalTagihan.toLocaleString("id-ID")}
            </span>
          </div>

          {result.totalDiskonPromo > 0 && (
            <div className="flex justify-between text-[#009339]">
              <span>Promo / Diskon</span>
              <span className="font-bold">
                -Rp{result.totalDiskonPromo.toLocaleString("id-ID")}
              </span>
            </div>
          )}

          <div className="flex justify-between border-t border-[#f0f5ee] pt-2 font-bold text-[#022f3a]">
            <span>Total Pembayaran</span>
            <span className="text-sm font-extrabold text-[#009339]">
              Rp{result.totalBayarAkhir.toLocaleString("id-ID")}
            </span>
          </div>

          <div className="border-t border-[#f0f5ee] pt-2.5">
            <span className="text-[11px] font-bold text-[#71858a]">
              Sumber Dana ({result.allocations.length}):
            </span>
            <div className="mt-1.5 space-y-1 pl-3 text-[11px]">
              {result.allocations.map((a, i) => (
                <div key={i} className="flex justify-between text-[#536b6d]">
                  <span className="font-medium">• {a.providerName}</span>
                  <span className="font-bold text-[#022f3a]">
                    Rp{a.nominalAlokasi.toLocaleString("id-ID")}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {!isSuccess && result.catatanKegagalan && (
            <div className="mt-3 rounded-xl bg-[#fff0ef] p-3 text-[11px] text-[#b5423d]">
              <strong>Keterangan Kegagalan:</strong>
              <p className="mt-1 leading-relaxed">{result.catatanKegagalan}</p>
            </div>
          )}
        </div>

        {/* Bottom Receipt */}
        <div className="border-t border-dashed border-[#dce8e0] pt-4 text-center">
          {isSuccess && (
            <p className="text-[11px] font-semibold text-[#58736a]">
              Terima kasih telah menggunakan U-LET
            </p>
          )}
          <div className="mt-1 font-mono text-[11px] text-[#71858a]">
            No. Ref: <strong>{result.kodeTransaksiUnik}</strong>
          </div>
        </div>
      </div>

      {/* Info integrasi Smart Budgeting saat sukses */}
      {isSuccess && result.budgetUpdated && (
        <div className="mx-auto flex max-w-md items-center justify-between gap-2 rounded-2xl border border-[#d6ebd2] bg-[#f1faee] px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-[#1d5e3a]">
            <PieChart className="h-4 w-4 shrink-0 text-[#009339]" />
            <span>
              Tercatat di <strong>Smart Budgeting</strong> (
              {result.budgetUpdated.kategori}:{" "}
              {result.budgetUpdated.persentaseBaru}% terpakai)
            </span>
          </div>
          <Link
            href={`/smart-budgeting?year=${result.budgetUpdated.year}&month=${result.budgetUpdated.month}`}
            className="shrink-0 font-extrabold text-[#009339] underline-offset-2 hover:underline"
          >
            Lihat →
          </Link>
        </div>
      )}

      {/* FOOTER ACTIONS */}
      <div className="flex gap-3 pt-1">
        {isSuccess ? (
          <>
            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#dce8e2] bg-white px-4 py-3 text-xs font-bold text-[#31565c] shadow-xs transition hover:bg-[#edf5e8] active:scale-95"
            >
              {downloadSuccess ? (
                <>
                  <Check className="h-4 w-4 text-[#009339]" />
                  <span>Tersimpan</span>
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  <span>Download Resi</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleFinish}
              className="flex-1 rounded-xl bg-[#7ed957] py-3 text-xs font-extrabold text-[#063c43] shadow-md shadow-[#7ed957]/30 transition hover:bg-[#8ee267] active:scale-95"
            >
              Selesai
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onRetry}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#7ed957] py-3 text-xs font-extrabold text-[#063c43] shadow-md shadow-[#7ed957]/30 transition hover:bg-[#8ee267] active:scale-95"
          >
            <RotateCcw className="h-4 w-4" />
            <span>Coba Lagi</span>
          </button>
        )}
      </div>
    </div>
  );
}
