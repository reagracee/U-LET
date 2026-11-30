"use client";

import React, { useState } from "react";
import { X, ArrowLeft } from "lucide-react";
import {
  QrisFundingSource,
  QrisMerchantPayload,
  QrisPromoItem,
  QrisTransactionResult,
  QrisWalletAllocationInput,
} from "../types";
import { QrisStep1Detail } from "./QrisStep1Detail";
import { QrisStep2Review } from "./QrisStep2Review";
import { QrisStep3Pin } from "./QrisStep3Pin";
import { QrisStep4Receipt } from "./QrisStep4Receipt";

interface QrisPaymentModalProps {
  isOpen: boolean;
  merchant: QrisMerchantPayload | null;
  fundingSources: QrisFundingSource[];
  activePromos: QrisPromoItem[];
  onClose: () => void;
  onOpenPromoHub: () => void;
  onSuccess: () => void;
}

export function QrisPaymentModal({
  isOpen,
  merchant,
  fundingSources,
  activePromos,
  onClose,
  onOpenPromoHub,
  onSuccess,
}: QrisPaymentModalProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [modeAlokasi, setModeAlokasi] = useState<
    "SMART_AUTO_SPLIT" | "CUSTOM_MANUAL"
  >("SMART_AUTO_SPLIT");
  const [allocations, setAllocations] = useState<QrisWalletAllocationInput[]>([]);
  const [totalDiskon, setTotalDiskon] = useState<number>(0);
  const [totalBayarAkhir, setTotalBayarAkhir] = useState<number>(0);
  const [kategoriTransaksi, setKategoriTransaksi] = useState<string>("");
  const [promoAppliedId, setPromoAppliedId] = useState<string | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [transactionResult, setTransactionResult] =
    useState<QrisTransactionResult | null>(null);

  if (!isOpen || !merchant) return null;

  // Step 1 -> Step 2
  const handleProceedFromStep1 = (data: {
    modeAlokasi: "SMART_AUTO_SPLIT" | "CUSTOM_MANUAL";
    allocations: QrisWalletAllocationInput[];
    totalDiskon: number;
    totalBayarAkhir: number;
    kategoriTransaksi: string;
    promoAppliedId?: string | null;
  }) => {
    setModeAlokasi(data.modeAlokasi);
    setAllocations(data.allocations);
    setTotalDiskon(data.totalDiskon);
    setTotalBayarAkhir(data.totalBayarAkhir);
    setKategoriTransaksi(data.kategoriTransaksi);
    setPromoAppliedId(data.promoAppliedId || null);
    setStep(2);
  };

  // Step 2 -> Step 3
  const handleProceedToPin = () => {
    setStep(3);
  };

  // Step 3 PIN Submission
  const handleSubmitPin = async (
    pin: string,
    simulateRollback: boolean
  ) => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/qris", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          merchantName: merchant.merchantName,
          nmid: merchant.nmid,
          acquirer: merchant.acquirer,
          city: merchant.city,
          totalTagihan: merchant.billAmount,
          totalDiskonPromo: totalDiskon,
          totalBayarAkhir: totalBayarAkhir,
          modeAlokasi,
          kategoriTransaksi,
          metodePemindaian: merchant.metodePemindaian || "DEMO_SCAN",
          payloadQrisMentah: merchant.rawPayload,
          allocations,
          pin,
          simulateRollback,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal memproses transaksi QRIS.");
      }

      setTransactionResult(json.data);
      setStep(4);
      onSuccess();
    } finally {
      setIsLoading(false);
    }
  };

  const handleRetry = () => {
    setStep(1);
    setTransactionResult(null);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#011d23]/50 p-3 sm:p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex max-h-[92vh] w-full max-w-xl flex-col rounded-3xl border border-white/80 bg-white p-5 shadow-2xl shadow-[#022f3a]/30 sm:p-7">
        {/* MODAL HEADER */}
        <div className="flex items-center justify-between border-b border-[#e5eee7] pb-4">
          {/* Back button (Only for Step 2 & Step 3) */}
          <div className="w-8">
            {(step === 2 || step === 3) && (
              <button
                type="button"
                onClick={() => setStep((prev) => (prev - 1) as any)}
                className="grid h-8 w-8 place-items-center rounded-xl bg-[#f2f7f1] text-[#42676c] transition hover:bg-[#e4efe2] active:scale-95"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
          </div>

          <h2 className="font-heading text-lg font-bold text-[#022f3a]">
            Pembayaran QRIS
          </h2>

          {/* Close button X */}
          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-xl bg-[#f2f7f1] text-[#42676c] transition hover:bg-[#e4efe2] active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* MODAL CONTENT */}
        <div className="mt-4 flex-1 overflow-y-auto pr-1">
          {step === 1 && (
            <QrisStep1Detail
              merchant={merchant}
              fundingSources={fundingSources}
              activePromos={activePromos}
              onOpenPromoHub={onOpenPromoHub}
              onProceed={handleProceedFromStep1}
            />
          )}

          {step === 2 && (
            <QrisStep2Review
              merchant={merchant}
              allocations={allocations}
              totalTagihan={merchant.billAmount}
              totalDiskon={totalDiskon}
              totalBayarAkhir={totalBayarAkhir}
              kategoriTransaksi={kategoriTransaksi}
              onBack={() => setStep(1)}
              onProceedToPin={handleProceedToPin}
            />
          )}

          {step === 3 && (
            <QrisStep3Pin
              totalBayarAkhir={totalBayarAkhir}
              onBack={() => setStep(2)}
              onSubmitPin={handleSubmitPin}
              isLoading={isLoading}
            />
          )}

          {step === 4 && transactionResult && (
            <QrisStep4Receipt
              result={transactionResult}
              onRetry={handleRetry}
            />
          )}
        </div>
      </div>
    </div>
  );
}
