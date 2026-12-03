"use client";

import React, { useEffect, useState } from "react";
import { ArrowRight, ShieldCheck, Calendar, Wallet } from "lucide-react";
import {
  QrisMerchantPayload,
  QrisWalletAllocationInput,
} from "../types";

interface QrisStep2ReviewProps {
  merchant: QrisMerchantPayload;
  allocations: QrisWalletAllocationInput[];
  totalTagihan: number;
  totalDiskon: number;
  totalBayarAkhir: number;
  kategoriTransaksi: string;
  onBack: () => void;
  onProceedToPin: () => void;
}

export function QrisStep2Review({
  merchant,
  allocations,
  totalTagihan,
  totalDiskon,
  totalBayarAkhir,
  kategoriTransaksi,
  onBack,
  onProceedToPin,
}: QrisStep2ReviewProps) {
  const [currentDateFormatted, setCurrentDateFormatted] = useState<string>("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setCurrentDateFormatted(
        new Intl.DateTimeFormat("id-ID", {
          dateStyle: "full",
          timeStyle: "short",
          timeZone: "Asia/Jakarta",
        }).format(new Date())
      );
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const isMultiPayment = allocations.length > 1;

  return (
    <div className="space-y-4">
      {/* SECTION 1: HERO AMOUNT CARD */}
      <div
        className="relative overflow-hidden rounded-[22px] p-5 text-white shadow-xl shadow-[#022f3a]/15 sm:p-6"
        style={{
          background:
            "linear-gradient(155deg, #074148 0%, #085d50 56%, #0b7952 100%)",
        }}
      >
        <div className="pointer-events-none absolute -top-16 -right-16 h-48 w-48 rounded-full bg-[#7ed957]/15 blur-2xl" />

        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-extrabold tracking-widest text-[#a8e3b8] uppercase">
              NOMINAL TRANSAKSI
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold text-[#d5f7bd]">
              <ShieldCheck className="h-3 w-3 text-[#7ed957]" />
              SNAP Verifikasi
            </span>
          </div>

          <div className="mt-2 font-heading text-3xl font-black text-[#d5f7bd] sm:text-4xl">
            Rp{totalBayarAkhir.toLocaleString("id-ID")}
          </div>

          <div className="mt-2 flex items-center gap-1.5 text-xs text-[#cce5d9]">
            <Calendar className="h-3.5 w-3.5" />
            <span>{currentDateFormatted} WIB</span>
          </div>
        </div>
      </div>

      {/* SECTION 2: DETAIL TRANSAKSI */}
      <div className="rounded-2xl border border-[#dfeae2] bg-white p-4 shadow-xs">
        <h4 className="border-b border-[#f0f5ee] pb-2 text-xs font-extrabold tracking-wider text-[#71858a] uppercase">
          Rincian Transaksi
        </h4>

        <div className="mt-3 space-y-2.5 text-xs">
          <div className="flex justify-between">
            <span className="text-[#71858a]">Jenis Transaksi</span>
            <span className="font-bold text-[#022f3a]">Pembayaran QRIS</span>
          </div>

          <div className="flex justify-between">
            <span className="text-[#71858a]">Tujuan Merchant</span>
            <span className="font-bold text-[#022f3a]">
              {merchant.acquirer || "QRIS Merchant"}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-[#71858a]">ID Merchant (NMID)</span>
            <span className="font-mono text-[11px] font-semibold text-[#022f3a]">
              {merchant.nmid}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-[#71858a]">Nama Merchant</span>
            <span className="font-bold text-[#022f3a]">
              {merchant.merchantName}
            </span>
          </div>

          <div className="flex justify-between">
            <span className="text-[#71858a]">Kategori (Smart Budgeting)</span>
            <span className="rounded-md bg-[#edf8e9] px-2 py-0.5 text-[11px] font-bold text-[#1f793b]">
              {kategoriTransaksi}
            </span>
          </div>

          <div className="border-t border-[#f0f5ee] pt-2">
            <div className="flex justify-between">
              <span className="text-[#71858a]">Nominal Tagihan</span>
              <span className="font-semibold text-[#022f3a]">
                Rp{totalTagihan.toLocaleString("id-ID")}
              </span>
            </div>

            {totalDiskon > 0 && (
              <div className="mt-1 flex justify-between text-[#009339]">
                <span>Potongan Promo</span>
                <span className="font-bold">
                  -Rp{totalDiskon.toLocaleString("id-ID")}
                </span>
              </div>
            )}

            <div className="mt-1 flex justify-between font-bold text-[#022f3a]">
              <span>Total Pembayaran</span>
              <span className="text-sm font-black text-[#009339]">
                Rp{totalBayarAkhir.toLocaleString("id-ID")}
              </span>
            </div>
          </div>
        </div>

        {/* SECTION 3: SUMBER DANA */}
        <div className="mt-4 border-t border-[#f0f5ee] pt-3">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#71858a]">
            <Wallet className="h-3.5 w-3.5 text-[#009339]" />
            <span>Sumber Dana:</span>
            <span className="text-[#022f3a]">
              {isMultiPayment ? "Multi-Payment" : "Single Source"}
            </span>
          </div>

          <div className="mt-2 space-y-1.5 pl-4">
            {allocations.map((alloc, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between text-xs text-[#526a6d]"
              >
                <span className="flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-[#009339]" />
                  <span className="font-semibold">{alloc.providerName}</span>
                </span>
                <span className="font-bold text-[#022f3a]">
                  Rp{alloc.nominalAlokasi.toLocaleString("id-ID")}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* FOOTER ACTIONS */}
      <div className="flex gap-3 pt-1">
        <button
          type="button"
          onClick={onBack}
          className="flex-1 rounded-xl border border-[#dce8e2] bg-white py-3 text-xs font-bold text-[#31565c] transition hover:bg-[#edf5e8] active:scale-95"
        >
          Kembali
        </button>

        <button
          type="button"
          onClick={onProceedToPin}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#7ed957] py-3 text-xs font-extrabold text-[#063c43] shadow-md shadow-[#7ed957]/30 transition hover:bg-[#8ee267] active:scale-95"
        >
          <span>Lanjutkan</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
