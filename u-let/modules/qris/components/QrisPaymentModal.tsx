"use client";

import React, { useState, useEffect } from "react";
import { X, ArrowLeft } from "lucide-react";
import {
  QrisBudgetSnapshot,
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
  userId?: string;
  merchant: QrisMerchantPayload | null;
  fundingSources: QrisFundingSource[];
  activePromos: QrisPromoItem[];
  budgetSnapshot?: QrisBudgetSnapshot | null;
  onClose: () => void;
  onSuccess: () => void;
}

export function QrisPaymentModal({
  isOpen,
  userId,
  merchant,
  fundingSources,
  activePromos,
  budgetSnapshot,
  onClose,
  onSuccess,
}: QrisPaymentModalProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [modeAlokasi, setModeAlokasi] = useState<
    "SMART_AUTO_SPLIT" | "CUSTOM_MANUAL"
  >("SMART_AUTO_SPLIT");
  const [allocations, setAllocations] = useState<QrisWalletAllocationInput[]>(
    []
  );
  const [totalDiskon, setTotalDiskon] = useState<number>(0);
  const [totalBayarAkhir, setTotalBayarAkhir] = useState<number>(0);
  const [kategoriTransaksi, setKategoriTransaksi] = useState<string>("");

  const [isLoading, setIsLoading] = useState(false);
  const [transactionResult, setTransactionResult] =
    useState<QrisTransactionResult | null>(null);

  // Reset setiap kali modal dibuka untuk merchant baru
  useEffect(() => {
    if (isOpen && merchant) {
      setStep(1);
      setModeAlokasi("SMART_AUTO_SPLIT");
      setAllocations([]);
      setTotalDiskon(0);
      setTotalBayarAkhir(merchant.billAmount);
      setKategoriTransaksi("");
      setTransactionResult(null);
      setIsLoading(false);
    }
  }, [isOpen, merchant]);

  if (!isOpen || !merchant) return null;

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
    setStep(2);
  };

  const handleProceedToPin = () => {
    setStep(3);
  };

  const handleSubmitPin = async (pin: string, simulateRollback: boolean) => {
    setIsLoading(true);
    try {
      const endpoint = userId
        ? `/api/qris?userId=${encodeURIComponent(userId)}`
        : "/api/qris";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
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
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#022f3a]/45 p-3 backdrop-blur-md sm:p-4">
      <div className="relative flex max-h-[90vh] w-full max-w-[540px] flex-col rounded-[24px] border border-white/80 bg-white shadow-2xl shadow-[#022f3a]/30">
        {/* MODAL HEAD (68px persis MU 8_QRIS.html) */}
        <div className="flex h-[68px] shrink-0 items-center justify-between border-b border-[#e5eee7] px-5 sm:px-6">
          <div className="w-9">
            {(step === 2 || step === 3) && (
              <button
                type="button"
                onClick={() => setStep((prev) => (prev - 1) as 1 | 2 | 3 | 4)}
                className="grid h-9 w-9 place-items-center rounded-xl bg-[#f2f7f1] text-[#42676c] transition hover:bg-[#e4efe2] active:scale-95"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            )}
          </div>

          <h2 className="font-heading text-lg font-extrabold text-[#022f3a]">
            Pembayaran QRIS
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup modal"
            className="grid h-9 w-9 place-items-center rounded-xl bg-[#f2f7f1] text-[#42676c] transition hover:bg-[#e4efe2] active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* MODAL BODY */}
        <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-6 sm:py-5">
          {step === 1 && (
            <QrisStep1Detail
              merchant={merchant}
              fundingSources={fundingSources}
              activePromos={activePromos}
              budgetSnapshot={budgetSnapshot}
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
