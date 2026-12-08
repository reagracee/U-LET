"use client";

import React, { useEffect, useRef } from "react";
import { Check, Download, Lock, X } from "lucide-react";
import { BrandLogo } from "@/components/brand";
import { downloadReceiptAsPng } from "@/lib/receipt-download";
import {
  SplitBillFundingSource,
  SplitBillItem,
  SplitBillReceiptData,
  SplitBillSourceId,
} from "../types";
import {
  formatDateLabel,
  formatPhoneDisplay,
  formatRupiah,
  SourceLogoTile,
} from "../utils/formatters";

interface SplitBillSourceStepProps {
  bill: SplitBillItem;
  dueAmount: number;
  sources: SplitBillFundingSource[];
  selectedSourceId: SplitBillSourceId | "";
  onSelectSource: (id: SplitBillSourceId) => void;
}

export const SplitBillSourceStep: React.FC<SplitBillSourceStepProps> = ({
  bill,
  dueAmount,
  sources,
  selectedSourceId,
  onSelectSource,
}) => {
  return (
    <div className="space-y-4 animate-fadeIn">
      <h1 className="font-heading font-extrabold text-xl text-[#022f3a]">
        Pilih Sumber Dana
      </h1>

      {/* Card Total Pembayaran */}
      <div className="w-full rounded-2xl bg-[#f4fbf1] border border-[#d6eccf] p-5 text-center space-y-1">
        <small className="block text-xs font-bold text-[#4e7762]">
          Total yang harus dibayarkan
        </small>
        <strong className="block font-heading font-extrabold text-2xl sm:text-3xl text-[#105c31]">
          {formatRupiah(dueAmount)}
        </strong>
        <span className="block text-xs text-[#617b75] font-medium">
          {bill.title}
        </span>
      </div>

      {/* Daftar Sumber Dana (Single Source Only) */}
      <div className="flex items-center justify-between">
        <b className="text-sm font-extrabold text-[#022f3a]">Sumber Dana</b>
        <small className="text-xs text-[#6d827e] font-semibold">
          Pilih satu sumber
        </small>
      </div>

      <div className="space-y-2.5">
        {sources.map((source) => {
          const selected = selectedSourceId === source.id;
          const insufficient = source.balance < dueAmount;

          return (
            <button
              key={source.id}
              type="button"
              disabled={insufficient}
              onClick={() => {
                if (!insufficient) onSelectSource(source.id);
              }}
              className={`w-full text-left p-3.5 rounded-2xl border transition-all ${
                insufficient
                  ? "bg-[#fafbfa] border-[#e7ece8] opacity-70 cursor-not-allowed"
                  : selected
                  ? "bg-[#eef9ea] border-[#61c246] shadow-xs cursor-pointer"
                  : "bg-white border-[#e0ebe3] hover:border-[#9cd887] cursor-pointer"
              }`}
            >
              <div className="flex items-center gap-3">
                <SourceLogoTile sourceId={source.id} />
                <div className="flex-1 min-w-0">
                  <b className="block text-sm font-bold text-[#022f3a]">
                    {source.name}
                  </b>
                  <span className="block text-[11px] text-[#7c908b]">
                    {source.account}
                  </span>
                </div>
                <strong className="text-sm font-extrabold text-[#022f3a] shrink-0">
                  {formatRupiah(source.balance)}
                </strong>
                <span
                  className={`w-5 h-5 rounded-full border-2 grid place-items-center shrink-0 transition-colors ${
                    selected
                      ? "bg-[#009339] border-[#009339] text-white"
                      : "border-[#c7d7cb] bg-white"
                  }`}
                >
                  {selected && <Check className="w-3 h-3" strokeWidth={3} />}
                </span>
              </div>

              {insufficient && (
                <div className="mt-2 pt-2 border-t border-[#edf1ee] text-[11px] font-semibold text-[#b84742]">
                  Saldo tidak mencukupi untuk bagian tagihan ini
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};

interface SplitBillPinStepProps {
  dueAmount: number;
  pin: string;
  simulateFail: boolean;
  isDemoUser: boolean;
  isSubmitting: boolean;
  onChangePin: (next: string) => void;
  onToggleSimulateFail: (checked: boolean) => void;
  onSubmitPin: () => void;
}

export const SplitBillPinStep: React.FC<SplitBillPinStepProps> = ({
  dueAmount,
  pin,
  simulateFail,
  isDemoUser,
  isSubmitting,
  onChangePin,
  onToggleSimulateFail,
  onSubmitPin,
}) => {
  const pinRef = React.useRef(pin);
  const submittingRef = React.useRef(isSubmitting);
  const onChangePinRef = React.useRef(onChangePin);
  const onSubmitPinRef = React.useRef(onSubmitPin);

  useEffect(() => {
    pinRef.current = pin;
  }, [pin]);
  useEffect(() => {
    submittingRef.current = isSubmitting;
  }, [isSubmitting]);
  useEffect(() => {
    onChangePinRef.current = onChangePin;
  }, [onChangePin]);
  useEffect(() => {
    onSubmitPinRef.current = onSubmitPin;
  }, [onSubmitPin]);

  const handleKeyPress = (k: string) => {
    if (isSubmitting) return;
    if (k === "clear") {
      onChangePin("");
    } else if (k === "del") {
      onChangePin(pin.slice(0, -1));
    } else if (/^\d$/.test(k) && pin.length < 6) {
      onChangePin(pin + k);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (submittingRef.current) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) &&
        target.getAttribute("type") !== "checkbox"
      ) {
        return;
      }

      const current = pinRef.current;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (current.length < 6) {
          const next = current + e.key;
          pinRef.current = next;
          onChangePinRef.current(next);
        }
      } else if (e.key === "Backspace") {
        e.preventDefault();
        const next = current.slice(0, -1);
        pinRef.current = next;
        onChangePinRef.current(next);
      } else if (e.key === "Delete" || e.key === "Escape") {
        e.preventDefault();
        pinRef.current = "";
        onChangePinRef.current("");
      } else if (e.key === "Enter" && current.length === 6) {
        e.preventDefault();
        onSubmitPinRef.current();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="max-w-sm mx-auto text-center space-y-4 py-2 animate-fadeIn">
      <div className="w-14 h-14 rounded-2xl bg-[#edf8e8] text-[#268443] grid place-items-center mx-auto shadow-xs">
        <Lock className="w-6 h-6" />
      </div>

      <div className="space-y-1">
        <h2 className="font-heading font-extrabold text-xl text-[#022f3a]">
          Masukkan PIN U-LET
        </h2>
        <p className="text-xs text-[#61787d] leading-relaxed">
          Masukkan PIN 6 digit untuk mengonfirmasi pembayaran Split Bill sebesar{" "}
          <b className="text-[#022f3a]">{formatRupiah(dueAmount)}</b>.
        </p>
      </div>

      {/* 6 Indikator PIN */}
      <div className="flex items-center justify-center gap-3 pt-1">
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className={`w-3.5 h-3.5 rounded-full transition-all ${
              i < pin.length
                ? "bg-[#009339] scale-110 shadow-[0_0_0_4px_rgba(126,217,87,0.2)]"
                : "bg-[#dce7de]"
            }`}
          />
        ))}
      </div>
      <div className="text-xs font-bold text-[#61787d]">{pin.length}/6 digit</div>

      {/* Numeric Keypad */}
      <div className="grid grid-cols-3 gap-2.5 max-w-[270px] mx-auto pt-1">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "del"].map(
          (k) => (
            <button
              key={k}
              type="button"
              disabled={isSubmitting}
              onClick={() => handleKeyPress(k)}
              aria-label={
                k === "clear"
                  ? "Hapus semua PIN"
                  : k === "del"
                  ? "Hapus digit terakhir"
                  : `Angka ${k}`
              }
              className="h-12 rounded-xl border border-[#e0ebe3] bg-white hover:bg-[#f5faf3] active:scale-95 font-heading font-extrabold text-lg text-[#022f3a] transition-all cursor-pointer shadow-2xs"
            >
              {k === "clear" ? "C" : k === "del" ? "⌫" : k}
            </button>
          )
        )}
      </div>

      {/* Simulasi Transaksi Gagal */}
      <label className="inline-flex items-center justify-center gap-2 text-xs text-[#4b6468] cursor-pointer pt-1">
        <input
          type="checkbox"
          checked={simulateFail}
          onChange={(e) => onToggleSimulateFail(e.target.checked)}
          className="rounded border-[#bfd3c3] text-[#009339] focus:ring-[#7ed957]"
        />
        <span>Simulasikan transaksi gagal (rollback)</span>
      </label>

      {isDemoUser && (
        <p className="text-xs text-[#6f8387]">
          PIN demo: <b className="text-[#022f3a]">123456</b>
        </p>
      )}
    </div>
  );
};

interface SplitBillReceiptStepProps {
  receipt: SplitBillReceiptData;
  showToast: (msg: string) => void;
}

export const SplitBillReceiptStep: React.FC<SplitBillReceiptStepProps> = ({
  receipt,
  showToast,
}) => {
  const receiptCardRef = useRef<HTMLDivElement>(null);
  const isSuccess = receipt.success;
  const formattedAmount = formatRupiah(receipt.amount);
  const formattedTime = formatDateLabel(receipt.paidAt, true);

  const handleDownload = async () => {
    if (!isSuccess) return;
    showToast("Mengunduh bukti pembayaran Split Bill (.png)...");
    try {
      await downloadReceiptAsPng(
        receiptCardRef.current,
        `bukti-split-bill-${receipt.reference}.png`,
        {
          title: "Bukti Pembayaran Split Bill",
          amount: formattedAmount,
          date: formattedTime,
          refNumber: receipt.reference,
          status: "BERHASIL",
          details: [
            { label: "Jenis Transaksi", value: "Split Bill" },
            { label: "Tujuan", value: "U-LET" },
            { label: "Nama Penerima", value: receipt.creatorName },
            {
              label: "Nomor Telepon Tujuan",
              value: formatPhoneDisplay(receipt.creatorPhone),
            },
            { label: "Kategori Transaksi", value: receipt.category },
            { label: "Keterangan", value: receipt.billName },
            { label: "Sumber Dana", value: receipt.sourceName },
          ],
        }
      );
      showToast("Bukti pembayaran berhasil diunduh (.png).");
    } catch {
      showToast("Gagal mengunduh gambar bukti pembayaran.");
    }
  };

  return (
    <div className="max-w-md mx-auto py-2 animate-fadeIn">
      <div
        ref={receiptCardRef}
        className="bg-white border border-[#e0ebe3] rounded-3xl p-6 shadow-md relative overflow-hidden"
      >
        {/* Top Green Accent */}
        <div
          className={`absolute inset-x-0 top-0 h-1.5 ${
            isSuccess ? "bg-[#009339]" : "bg-[#d85c54]"
          }`}
        />

        {/* Brand Header */}
        <div className="flex flex-col items-center text-center pb-4 border-b border-[#edf2ee]">
          <div className="bg-white px-4 py-2 rounded-xl border border-[#eef3ef] shadow-2xs mb-2">
            <BrandLogo variant="default" className="w-auto h-7 object-contain" />
          </div>
          <span className="text-[10px] tracking-widest font-extrabold text-[#71858a] uppercase">
            BUKTI PEMBAYARAN SPLIT BILL
          </span>
        </div>

        {/* Status Icon + Title + Amount */}
        <div className="text-center py-4 space-y-2 border-b border-dashed border-[#dce7de]">
          <div
            className={`w-14 h-14 rounded-full grid place-items-center mx-auto ${
              isSuccess
                ? "bg-[#e9f8e5] text-[#27934d] border border-[#cbe9c1]"
                : "bg-[#fff0ef] text-[#b5423d] border border-[#fbd4d2]"
            }`}
          >
            {isSuccess ? (
              <Check className="w-7 h-7" strokeWidth={2.5} />
            ) : (
              <X className="w-7 h-7" strokeWidth={2.5} />
            )}
          </div>
          <h2 className="font-heading font-extrabold text-lg text-[#022f3a]">
            {isSuccess ? "Pembayaran berhasil" : "Pembayaran belum berhasil"}
          </h2>
          <div>
            <strong
              className={`block font-heading font-extrabold text-2xl ${
                isSuccess ? "text-[#164e36]" : "text-[#b5423d]"
              }`}
            >
              {formattedAmount}
            </strong>
            <span className="block text-xs text-[#7c908b] mt-0.5">
              {formattedTime}
            </span>
          </div>
        </div>

        {/* Detail Transaksi */}
        <div className="py-4 space-y-2.5 text-xs border-b border-[#edf2ee]">
          <div className="flex justify-between gap-3">
            <span className="text-[#728783]">Jenis Transaksi</span>
            <b className="text-[#022f3a] text-right">Split Bill</b>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#728783]">Tujuan</span>
            <b className="text-[#022f3a] text-right">U-LET</b>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#728783]">Nama Penerima</span>
            <b className="text-[#022f3a] text-right break-words">
              {receipt.creatorName || "-"}
            </b>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#728783]">Nomor Telepon Tujuan</span>
            <b className="text-[#022f3a] text-right">
              {formatPhoneDisplay(receipt.creatorPhone)}
            </b>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#728783]">Kategori Transaksi</span>
            <b className="text-[#022f3a] text-right">{receipt.category}</b>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#728783]">Keterangan</span>
            <b className="text-[#022f3a] text-right break-words">
              {receipt.billName}
            </b>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-[#728783]">Sumber Dana</span>
            <b className="text-[#022f3a] text-right">{receipt.sourceName}</b>
          </div>
        </div>

        {/* Footer Receipt */}
        <div className="pt-4 flex items-center justify-between gap-3 text-xs">
          {isSuccess ? (
            <>
              <span className="text-[#61787d]">
                Terima kasih telah menggunakan U-LET
              </span>
              <b className="font-heading font-extrabold text-[#022f3a]">
                {receipt.reference}
              </b>
            </>
          ) : (
            <>
              <span className="text-[#728783]">Status transaksi</span>
              <b className="font-heading font-extrabold text-[#b84742]">
                Tidak berhasil
              </b>
            </>
          )}
        </div>
      </div>

      {/* Expose download helper button via data attribute or parent trigger? Better: pass trigger via callback! */}
      <ReceiptDownloadBridge onDownload={handleDownload} />
    </div>
  );
};

// Lightweight hidden trigger or exported helper isn't needed if parent triggers Download button directly;
// let's export download handler via a small ref-less event or prop. Actually, let's attach a global window listener or better yet pass an action ref!
const ReceiptDownloadBridge: React.FC<{ onDownload: () => void }> = ({
  onDownload,
}) => {
  useEffect(() => {
    const listener = () => onDownload();
    window.addEventListener("ulet:splitbill-download-receipt", listener);
    return () =>
      window.removeEventListener("ulet:splitbill-download-receipt", listener);
  }, [onDownload]);
  return null;
};

export function triggerSplitBillReceiptDownload() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("ulet:splitbill-download-receipt"));
  }
}

export const SplitBillDownloadIcon = Download;
