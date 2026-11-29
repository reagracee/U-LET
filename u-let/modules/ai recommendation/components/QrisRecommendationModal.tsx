"use client";

import React, { useState, useEffect, useRef } from "react";
import Image from "next/image";
import {
  FundingSourceInfo,
  ProviderPromoItem,
  QrisPaymentReceipt,
  QRIS_TRANSACTION_CATEGORIES,
  QrisTransactionCategory,
} from "../types";
import { PromoHubPopover } from "./PromoHubPopover";

interface QrisRecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  defaultBill?: number;
  merchantName?: string;
  merchantId?: string;
  merchantLocation?: string;
}

type ModalStep = "payment" | "review" | "pin" | "result";
type PaymentMode = "smart" | "manual";

export const QrisRecommendationModal: React.FC<QrisRecommendationModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  defaultBill = 50000,
  merchantName = "Kedai Kopi Pagi",
  merchantId = "ID20261129001",
  merchantLocation = "Jakarta Selatan",
}) => {
  // Main state
  const [step, setStep] = useState<ModalStep>("payment");
  const [mode, setMode] = useState<PaymentMode>("smart");
  const [bill, setBill] = useState<number>(defaultBill);
  const [category, setCategory] = useState<string>("");
  const [selectedSourceIds, setSelectedSourceIds] = useState<string[]>([]);
  const [allocations, setAllocations] = useState<Record<string, number>>({});
  const [sources, setSources] = useState<FundingSourceInfo[]>([]);
  const [promos, setPromos] = useState<ProviderPromoItem[]>([]);
  const [appliedPromo, setAppliedPromo] = useState<ProviderPromoItem | null>(null);
  const [discount, setDiscount] = useState<number>(0);
  const [promoOpen, setPromoOpen] = useState<boolean>(false);
  const [validationAttempted, setValidationAttempted] = useState<boolean>(false);
  const [validationMessage, setValidationMessage] = useState<string>("");
  const [sessionId, setSessionId] = useState<string>("");

  // PIN & Execution state
  const [pin, setPin] = useState<string>("");
  const [pinError, setPinError] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [receipt, setReceipt] = useState<QrisPaymentReceipt | null>(null);

  // References
  const categoryCardRef = useRef<HTMLDivElement>(null);
  const modalBodyRef = useRef<HTMLDivElement>(null);

  // Load initial analysis from backend on open
  useEffect(() => {
    if (isOpen) {
      loadAnalysis(bill);
    } else {
      // Reset state on close
      setStep("payment");
      setMode("smart");
      setCategory("");
      setPin("");
      setPinError("");
      setValidationAttempted(false);
      setValidationMessage("");
      setReceipt(null);
    }
  }, [isOpen]);

  const loadAnalysis = async (amount: number) => {
    try {
      const res = await fetch(
        `/api/ai-recommendation?amount=${amount}&transactionType=QRIS`
      );
      const json = await res.json();
      if (json.success && json.data) {
        const data = json.data;
        setSources(data.sources || []);
        setPromos(data.availablePromos || []);
        setSessionId(data.sessionId || "");

        // Smart recommendation setup
        if (mode === "smart") {
          applySmartRecommendation(data);
        }
      }
    } catch (err) {
      console.error("Gagal memuat rekomendasi AI:", err);
    }
  };

  const applySmartRecommendation = (data: any) => {
    const recAllocations = data.recommendedAllocations || [];
    const newAllocMap: Record<string, number> = {};
    const selectedIds: string[] = [];

    recAllocations.forEach((item: any) => {
      newAllocMap[item.sourceId] = item.amount;
      selectedIds.push(item.sourceId);
    });

    setSelectedSourceIds(selectedIds);
    setAllocations(newAllocMap);
    setDiscount(data.totalDiscount || 0);

    if (data.totalDiscount > 0 && selectedIds.length === 1) {
      const p = (data.availablePromos || []).find(
        (promo: ProviderPromoItem) =>
          promo.provider.toLowerCase() === selectedIds[0].toLowerCase()
      );
      setAppliedPromo(p || null);
    } else {
      setAppliedPromo(null);
    }
  };

  // Recalculate promo when sources or bill change in Smart Mode
  const refreshSmartMode = (currentSources: FundingSourceInfo[], currentBill: number) => {
    const eligibleSources = currentSources.map((src) => {
      const matchingPromo = promos.find(
        (p) => p.provider.toLowerCase() === src.id.toLowerCase()
      );
      let disc = 0;
      if (matchingPromo && currentBill >= matchingPromo.min) {
        disc = Math.min(matchingPromo.benefitValue, matchingPromo.maxBenefit);
      }
      const due = Math.max(0, currentBill - disc);
      return {
        source: src,
        promo: matchingPromo,
        discount: disc,
        due,
        canCover: src.balance >= due,
      };
    });

    const viable = eligibleSources
      .filter((e) => e.canCover)
      .sort((a, b) => {
        if (b.discount !== a.discount) return b.discount - a.discount;
        return b.source.balance - a.source.balance;
      });

    if (viable.length > 0) {
      const best = viable[0];
      setSelectedSourceIds([best.source.id]);
      setAllocations({ [best.source.id]: best.due });
      setDiscount(best.discount);
      setAppliedPromo(best.promo || null);
    } else {
      // Split mode fallback
      setDiscount(0);
      setAppliedPromo(null);
      let remaining = currentBill;
      const allocMap: Record<string, number> = {};
      const selIds: string[] = [];
      const sorted = [...currentSources].sort((a, b) => b.balance - a.balance);

      for (const s of sorted) {
        if (remaining <= 0) break;
        if (s.balance <= 0) continue;
        const take = Math.min(s.balance, remaining);
        allocMap[s.id] = take;
        selIds.push(s.id);
        remaining -= take;
      }
      setSelectedSourceIds(selIds);
      setAllocations(allocMap);
    }
  };

  // Handle Tab Switch (Smart vs Manual)
  const handleModeChange = (newMode: PaymentMode) => {
    if (newMode === mode) return;
    setMode(newMode);
    // Category wajib dipilih untuk setiap mode secara spesifik (tidak terbawa)
    setCategory("");
    setValidationAttempted(false);
    setValidationMessage("");
    setPromoOpen(false);

    if (newMode === "smart") {
      refreshSmartMode(sources, bill);
    } else {
      // Reset manual mode
      setDiscount(0);
      setAppliedPromo(null);
      setSelectedSourceIds([]);
      setAllocations({});
    }
  };

  // Handle Manual Checkbox Toggle
  const handleToggleSource = (sourceId: string, checked: boolean) => {
    if (mode === "smart") return; // Smart mode controls checkboxes automatically

    let nextSelected = [...selectedSourceIds];
    const nextAlloc = { ...allocations };

    if (checked && !nextSelected.includes(sourceId)) {
      nextSelected.push(sourceId);
      nextAlloc[sourceId] = 0;
    } else if (!checked) {
      nextSelected = nextSelected.filter((id) => id !== sourceId);
      delete nextAlloc[sourceId];
    }

    // In manual mode, single selection can get promo if applicable
    if (nextSelected.length === 1) {
      const singleId = nextSelected[0];
      const matchingPromo = promos.find(
        (p) => p.provider.toLowerCase() === singleId.toLowerCase()
      );
      if (matchingPromo && bill >= matchingPromo.min) {
        const disc = Math.min(matchingPromo.benefitValue, matchingPromo.maxBenefit);
        setDiscount(disc);
        setAppliedPromo(matchingPromo);
      } else {
        setDiscount(0);
        setAppliedPromo(null);
      }
    } else {
      setDiscount(0);
      setAppliedPromo(null);
    }

    setSelectedSourceIds(nextSelected);
    setAllocations(nextAlloc);
  };

  // Handle Manual Allocation Input
  const handleAllocationChange = (sourceId: string, rawVal: string) => {
    const numeric = parseInt(rawVal.replace(/\D/g, "") || "0", 10);
    setAllocations((prev) => ({
      ...prev,
      [sourceId]: numeric,
    }));
  };

  // Helper "Bagi Rata" (Equal Split)
  const handleSplitEvenly = () => {
    if (selectedSourceIds.length === 0) {
      setValidationMessage(
        "Pilih checkbox sumber dana terlebih dahulu sebelum menggunakan Bagi Rata."
      );
      setValidationAttempted(true);
      return;
    }

    const payableDue = Math.max(0, bill - discount);
    const n = selectedSourceIds.length;
    if (payableDue < n) {
      setValidationMessage(
        "Nominal pembayaran belum cukup untuk dibagi positif ke seluruh sumber yang dipilih."
      );
      return;
    }

    const base = Math.floor(payableDue / n);
    const remainder = payableDue - base * n;

    const nextAlloc: Record<string, number> = {};
    for (let i = 0; i < selectedSourceIds.length; i++) {
      const sId = selectedSourceIds[i];
      const amt = base + (i === 0 ? remainder : 0);
      const src = sources.find((s) => s.id === sId);
      if (src && amt > src.balance) {
        setValidationMessage(`Saldo ${src.name} tidak mencukupi untuk pembagian rata.`);
        return;
      }
      nextAlloc[sId] = amt;
    }

    if (n > 1) {
      setDiscount(0);
      setAppliedPromo(null);
    }
    setAllocations(nextAlloc);
    setValidationMessage("");
  };

  // Calculations
  const payableAmount = Math.max(0, bill - discount);
  const totalAllocated = selectedSourceIds.reduce(
    (sum, id) => sum + (Number(allocations[id]) || 0),
    0
  );
  const remainingAllocation = payableAmount - totalAllocated;
  const progressPercent =
    payableAmount > 0
      ? Math.max(0, Math.min(100, (totalAllocated / payableAmount) * 100))
      : 0;

  // Validation Check
  const checkValidity = (): { valid: boolean; error?: string } => {
    if (bill <= 0) return { valid: false, error: "Nominal tagihan harus lebih dari Rp0." };
    if (selectedSourceIds.length === 0)
      return { valid: false, error: "Pilih setidaknya satu sumber dana pembayaran." };
    if (Math.round(totalAllocated) !== Math.round(payableAmount))
      return {
        valid: false,
        error: "Total alokasi dana harus sama dengan total setelah promo.",
      };

    for (const sId of selectedSourceIds) {
      const src = sources.find((s) => s.id === sId);
      const alloc = Number(allocations[sId]) || 0;
      if (alloc <= 0)
        return {
          valid: false,
          error: `Nominal alokasi untuk ${src?.name || sId} harus lebih dari Rp0.`,
        };
      if (src && alloc > src.balance)
        return {
          valid: false,
          error: `Saldo ${src.name} tidak mencukupi untuk nominal alokasi yang dimasukkan.`,
        };
    }

    if (!category) {
      return {
        valid: false,
        error: "Kategori Transaksi wajib dipilih sebelum pembayaran dapat dilanjutkan.",
      };
    }

    return { valid: true };
  };

  const isFormValid = checkValidity().valid;

  // Handle Bayar CTA Click
  const handleProceedToReview = () => {
    setValidationAttempted(true);
    const result = checkValidity();
    if (!result.valid) {
      setValidationMessage(result.error || "Lengkapi data transaksi.");
      if (!category && categoryCardRef.current && modalBodyRef.current) {
        categoryCardRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
      }
      return;
    }
    setValidationMessage("");
    setStep("review");
  };

  // Handle PIN Keypad Click
  const handlePinKey = (key: string) => {
    if (key === "clear") {
      setPin("");
      setPinError("");
    } else if (key === "del") {
      setPin((prev) => prev.slice(0, -1));
      setPinError("");
    } else if (pin.length < 6) {
      const nextPin = pin + key;
      setPin(nextPin);
      setPinError("");
      if (nextPin.length === 6) {
        submitPayment(nextPin);
      }
    }
  };

  // Execute Payment to API
  const submitPayment = async (pinToSubmit: string) => {
    setIsSubmitting(true);
    setPinError("");

    try {
      const payload = {
        action: "execute-payment",
        sessionId,
        pin: pinToSubmit,
        mode,
        bill,
        discount,
        category,
        merchantInfo: {
          merchantName,
          merchantId,
          location: merchantLocation,
          provider: "QRIS",
        },
        allocations: selectedSourceIds.map((id) => ({
          sourceId: id,
          amount: Number(allocations[id]) || 0,
        })),
      };

      const res = await fetch("/api/ai-recommendation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal memproses pembayaran QRIS.");
      }

      setReceipt(json.data);
      setStep("result");
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setPinError(err.message || "PIN keamanan salah atau transaksi gagal.");
      setPin("");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Download Receipt PNG using HTML5 Canvas (WF 11 & MU 11)
  const handleDownloadReceipt = () => {
    if (!receipt) return;
    try {
      const canvas = document.createElement("canvas");
      const width = 800;
      const height = 1100;
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      // Draw background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, width, height);

      // Header Banner
      const grad = ctx.createLinearGradient(0, 0, width, 220);
      grad.addColorStop(0, "#063c43");
      grad.addColorStop(1, "#009339");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, 220);

      // Brand Title
      ctx.fillStyle = "#ffffff";
      ctx.font = "bold 34px Raleway, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("U-LET", width / 2, 70);

      ctx.font = "bold 24px Raleway, sans-serif";
      ctx.fillText("BUKTI PEMBAYARAN QRIS", width / 2, 120);

      ctx.font = "16px Roboto, sans-serif";
      ctx.fillStyle = "#d8ffbd";
      ctx.fillText("Transaksi Berhasil & Terverifikasi", width / 2, 160);

      // Card Body
      ctx.textAlign = "left";
      ctx.fillStyle = "#022f3a";
      let y = 290;
      const pad = 80;

      const drawRow = (label: string, val: string, isBold = false) => {
        ctx.fillStyle = "#71858a";
        ctx.font = "18px Roboto, sans-serif";
        ctx.fillText(label, pad, y);

        ctx.fillStyle = isBold ? "#009339" : "#022f3a";
        ctx.font = isBold ? "bold 22px Raleway, sans-serif" : "600 18px Roboto, sans-serif";
        ctx.textAlign = "right";
        ctx.fillText(val, width - pad, y);
        ctx.textAlign = "left";

        y += 45;
        ctx.strokeStyle = "#eef2ed";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad, y - 20);
        ctx.lineTo(width - pad, y - 20);
        ctx.stroke();
      };

      drawRow("Merchant", receipt.merchantName);
      drawRow("ID Merchant", receipt.merchantId);
      drawRow("Lokasi", receipt.merchantLocation);
      drawRow("Kategori", receipt.category);
      drawRow(
        "Total Tagihan",
        new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(
          receipt.totalBill
        )
      );
      if (receipt.discount > 0) {
        drawRow(
          "Potongan Promo",
          `-${new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(
            receipt.discount
          )}`
        );
      }
      drawRow(
        "Total Pembayaran",
        new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(
          receipt.totalPaid
        ),
        true
      );
      drawRow("No. Referensi", receipt.referenceNumber);
      drawRow("Waktu Transaksi", receipt.transactionDate);

      // Sumber Dana
      y += 10;
      ctx.fillStyle = "#022f3a";
      ctx.font = "bold 20px Raleway, sans-serif";
      ctx.fillText("Rincian Sumber Dana:", pad, y);
      y += 35;

      receipt.allocations.forEach((alloc) => {
        drawRow(
          alloc.sourceName,
          new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR" }).format(
            alloc.amount
          )
        );
      });

      // Footer
      ctx.textAlign = "center";
      ctx.fillStyle = "#8a9b9d";
      ctx.font = "14px Roboto, sans-serif";
      ctx.fillText(
        "Terima kasih telah bertransaksi menggunakan Smart AI Recommendation U-LET.",
        width / 2,
        height - 50
      );

      // Export Blob & Trigger Download
      canvas.toBlob((blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `U-LET_QRIS_${receipt.referenceNumber}.png`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 2000);
      });
    } catch (e) {
      console.error("Gagal mengunduh bukti QRIS:", e);
    }
  };

  const formatIDR = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getSourceInitial = (id: string) => {
    switch (id.toLowerCase()) {
      case "ulet":
        return "U";
      case "gopay":
        return "G";
      case "ovo":
        return "OVO";
      case "dana":
        return "D";
      case "shopee":
      case "shopeepay":
        return "S";
      case "bca":
        return "BCA";
      default:
        return "?";
    }
  };

  const getSourceBg = (id: string) => {
    switch (id.toLowerCase()) {
      case "ulet":
        return "bg-[#e1f5d8] text-[#1e783a]";
      case "gopay":
        return "bg-[#dff0ff] text-[#1671b4]";
      case "ovo":
        return "bg-[#f1e3ff] text-[#6b3e9c]";
      case "dana":
        return "bg-[#e1efff] text-[#1974bb]";
      case "shopee":
      case "shopeepay":
        return "bg-[#fff0e6] text-[#d66d34]";
      case "bca":
        return "bg-[#e3edff] text-[#24539d]";
      default:
        return "bg-[#eff3f0] text-[#022f3a]";
    }
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-[#011d23]/55 backdrop-blur-xs animate-fadeIn"
      role="dialog"
      aria-modal="true"
      aria-label="Pembayaran QRIS"
    >
      <div className="relative w-full max-w-[540px] bg-white border border-[#dce8de] rounded-[24px] shadow-[0_24px_70px_rgba(2,47,58,0.18)] flex flex-col max-h-[92vh] overflow-hidden">
        {/* ======================================================== */}
        {/* HEADER (Stay at Top - WF 11) */}
        {/* ======================================================== */}
        <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md px-5 py-4 border-b border-[#edf2ed] flex items-center justify-between">
          {step === "review" || step === "pin" ? (
            <button
              type="button"
              onClick={() => {
                if (step === "pin") setStep("review");
                else if (step === "review") setStep("payment");
              }}
              aria-label="Kembali"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[#f0f6ee] hover:bg-[#e4ede1] text-[#276445] text-xs font-bold transition-all cursor-pointer"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="m15 18-6-6 6-6" />
              </svg>
              <span>Kembali</span>
            </button>
          ) : (
            <div className="w-16" />
          )}

          <h2 className="font-display font-extrabold text-base sm:text-lg text-[#022f3a] text-center flex-1">
            {step === "payment" && "Pembayaran QRIS"}
            {step === "review" && "Tinjau Pembayaran"}
            {step === "pin" && "PIN Keamanan"}
            {step === "result" && "Bukti Pembayaran"}
          </h2>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup"
            className="w-8 h-8 rounded-xl bg-[#f1f5ef] hover:bg-[#e4ede1] text-[#5e7779] hover:text-[#022f3a] flex items-center justify-center transition-colors cursor-pointer"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </header>

        {/* ======================================================== */}
        {/* CONTENT (Scroll - WF 11) */}
        {/* ======================================================== */}
        <main ref={modalBodyRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {/* STEP 1: PAYMENT SETUP */}
          {step === "payment" && (
            <>
              {/* Card Detail Transaksi QRIS (Full Width - WF 11) */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-[#063c43] to-[#0a5153] text-white flex items-center justify-between shadow-md">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center text-[#d8ffbd] font-black text-xs">
                    QRIS
                  </div>
                  <div>
                    <strong className="block font-display font-bold text-sm sm:text-base leading-tight">
                      {merchantName}
                    </strong>
                    <span className="block text-[11px] text-[#b3d7cf]">
                      ID: {merchantId} · {merchantLocation}
                    </span>
                  </div>
                </div>
                <div className="text-right">
                  <span className="block text-[10px] text-[#b3d7cf] uppercase tracking-wider font-semibold">
                    Total tagihan
                  </span>
                  <strong className="block font-display font-black text-lg sm:text-xl text-[#7ed957]">
                    {formatIDR(bill)}
                  </strong>
                </div>
              </div>

              {/* Promo Hub Trigger Button (WF 11) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setPromoOpen(!promoOpen)}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#cbe6c4] bg-[#f0f9ed] hover:bg-[#e4f5df] text-[#1c6f39] text-xs font-bold transition-all cursor-pointer shadow-xs"
                >
                  <span className="text-[#009339]">✦</span>
                  <span>Promo Hub</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-[#7ed957]/30 text-[#0f5427] text-[10px] font-black">
                    {promos.length} Promo Tersedia
                  </span>
                </button>

                {/* Promo Hub Popover (3-column grid) */}
                <div className="mt-2">
                  <PromoHubPopover
                    isOpen={promoOpen}
                    onClose={() => setPromoOpen(false)}
                    promos={promos}
                    merchantName={merchantName}
                  />
                </div>
              </div>

              {/* Segmented Control (Smart vs Manual - WF 11) */}
              <div className="grid grid-cols-2 p-1 rounded-xl bg-[#edf5e8] border border-[#dce8de]">
                <button
                  type="button"
                  onClick={() => handleModeChange("smart")}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mode === "smart"
                      ? "bg-white text-[#022f3a] shadow-sm"
                      : "text-[#5e7779] hover:text-[#022f3a]"
                  }`}
                >
                  Smart Recommendation
                </button>
                <button
                  type="button"
                  onClick={() => handleModeChange("manual")}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    mode === "manual"
                      ? "bg-white text-[#022f3a] shadow-sm"
                      : "text-[#5e7779] hover:text-[#022f3a]"
                  }`}
                >
                  Manual
                </button>
              </div>

              {/* Keterangan Smart Recommendation / Manual Helper */}
              {mode === "smart" ? (
                <div className="p-3 rounded-xl bg-[#eaf4e8] border border-[#d8e9d4] text-[#1c6f39] text-xs flex items-center gap-2">
                  <span className="text-[#009339] text-base">✦</span>
                  <p className="leading-relaxed">
                    Smart Recommendation memilih satu sumber dana dengan potongan promo paling besar yang memenuhi ketentuan.
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between p-3 rounded-xl bg-[#f4faf2] border border-[#dce8de]">
                  <p className="text-xs text-[#5e7779]">
                    Centang dan tentukan alokasi nominal secara mandiri.
                  </p>
                  <button
                    type="button"
                    onClick={handleSplitEvenly}
                    className="px-3 py-1 rounded-lg bg-[#063c43] text-white hover:bg-[#0a5153] text-[11px] font-bold cursor-pointer transition-colors"
                  >
                    Bagi Rata
                  </button>
                </div>
              )}

              {/* Rekomendasi Sumber Dana (Full Width - WF 11) */}
              <div className="space-y-2.5">
                <span className="block text-[11px] font-bold text-[#49656a] uppercase tracking-wider">
                  Sumber Dana Tersedia
                </span>
                {sources.map((src) => {
                  const isSelected = selectedSourceIds.includes(src.id);
                  const allocAmount = Number(allocations[src.id]) || 0;
                  const runningBalance = src.balance - (isSelected ? allocAmount : 0);
                  const isNegative = isSelected && runningBalance < 0;

                  return (
                    <article
                      key={src.id}
                      className={`p-3 rounded-2xl border transition-all ${
                        isSelected
                          ? "bg-[#f4f9f2] border-[#7ed957] shadow-xs"
                          : "bg-white border-[#e0eae1]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        {/* 1:1 Provider Logo */}
                        <div
                          className={`w-10 h-10 rounded-xl flex-shrink-0 flex items-center justify-center font-black text-xs border border-black/5 ${getSourceBg(
                            src.id
                          )}`}
                        >
                          {getSourceInitial(src.id)}
                        </div>

                        {/* Source Info */}
                        <div className="flex-1 min-w-0">
                          <b className="block text-xs font-bold text-[#022f3a] truncate">
                            {src.name}
                          </b>
                          <small className="block text-[10px] text-[#71858a]">
                            Saldo: {formatIDR(src.balance)}
                          </small>
                        </div>

                        {/* Allocation Input with Rp Prefix */}
                        <div className="w-28 sm:w-32">
                          <div className="flex items-center border border-[#dce8de] bg-white rounded-lg px-2 py-1 text-xs">
                            <span className="text-[#71858a] mr-1 text-[11px]">Rp</span>
                            <input
                              type="text"
                              inputMode="numeric"
                              disabled={mode === "smart" || !isSelected}
                              value={isSelected ? allocAmount || "" : ""}
                              onChange={(e) => handleAllocationChange(src.id, e.target.value)}
                              placeholder="0"
                              className="w-full font-bold text-[#022f3a] bg-transparent outline-none text-right"
                            />
                          </div>
                        </div>

                        {/* Checkbox */}
                        <div className="flex items-center pl-1">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            disabled={mode === "smart"}
                            onChange={(e) => handleToggleSource(src.id, e.target.checked)}
                            className="w-5 h-5 rounded-md accent-[#009339] cursor-pointer"
                          />
                        </div>
                      </div>

                      {/* Saldo Berjalan (Running Balance) */}
                      <div className="flex justify-end pt-2 mt-1 border-t border-[#edf2ed] text-[10px]">
                        <span className="text-[#71858a] mr-1.5">Saldo berjalan:</span>
                        <strong
                          className={`font-mono font-bold ${
                            isNegative ? "text-[#e75d58]" : "text-[#1e783a]"
                          }`}
                        >
                          {formatIDR(runningBalance)}
                        </strong>
                      </div>
                    </article>
                  );
                })}
              </div>

              {/* Ringkasan Alokasi (Full Width - WF 11) */}
              <section className="p-4 rounded-2xl bg-white border border-[#dce8de] shadow-xs space-y-2">
                <div className="flex justify-between text-xs text-[#5e7779]">
                  <span>Total tagihan</span>
                  <strong className="text-[#022f3a] font-bold">{formatIDR(bill)}</strong>
                </div>

                {discount > 0 && (
                  <div className="flex justify-between text-xs text-[#009339] font-semibold">
                    <span>Promo / Diskon</span>
                    <strong>−{formatIDR(discount)}</strong>
                  </div>
                )}

                <div className="flex justify-between text-sm pt-2 border-t border-[#edf2ed]">
                  <span className="font-bold text-[#022f3a]">Total setelah promo</span>
                  <strong className="font-display font-extrabold text-base text-[#009339]">
                    {formatIDR(payableAmount)}
                  </strong>
                </div>

                <div className="flex justify-between text-xs text-[#5e7779]">
                  <span>Total alokasi</span>
                  <strong className="text-[#022f3a] font-bold">{formatIDR(totalAllocated)}</strong>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 rounded-full bg-[#edf3ed] overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-[#7ed957] to-[#009339] transition-all duration-300"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>

                <div className="flex justify-between text-xs pt-1">
                  <span className="text-[#71858a]">Sisa alokasi</span>
                  <strong
                    className={`font-mono font-bold ${
                      remainingAllocation === 0 ? "text-[#009339]" : "text-[#e75d58]"
                    }`}
                  >
                    {formatIDR(remainingAllocation)}
                  </strong>
                </div>

                <p
                  className={`text-[11px] leading-tight pt-1 ${
                    isFormValid ? "text-[#1e783a]" : "text-[#71858a]"
                  }`}
                >
                  {isFormValid
                    ? "Alokasi sudah sesuai dan siap ditinjau."
                    : selectedSourceIds.length
                    ? "Sesuaikan alokasi agar totalnya sama dengan total setelah promo dan saldo mencukupi."
                    : "Pilih setidaknya satu sumber dana."}
                </p>
              </section>

              {/* Kategori Transaksi (Full Width - WF 11) */}
              <div
                ref={categoryCardRef}
                className={`p-4 rounded-2xl bg-white border transition-all ${
                  validationAttempted && !category
                    ? "border-[#e75d58] shadow-[0_0_0_3px_rgba(231,93,88,0.15)]"
                    : "border-[#dce8de]"
                }`}
              >
                <label
                  htmlFor="categorySelect"
                  className="block font-bold text-xs text-[#022f3a] mb-0.5"
                >
                  Kategori Transaksi
                </label>
                <p className="text-[11px] text-[#71858a] mb-2.5">
                  Pilih kategori untuk pencatatan pembayaran ini.
                </p>

                <select
                  id="categorySelect"
                  value={category}
                  onChange={(e) => {
                    setCategory(e.target.value);
                    if (validationMessage.includes("Kategori Transaksi")) {
                      setValidationMessage("");
                    }
                  }}
                  className={`w-full p-2.5 rounded-xl border text-xs text-[#022f3a] bg-[#fbfdf9] outline-none transition-colors ${
                    validationAttempted && !category
                      ? "border-[#e75d58] bg-[#fff8f8]"
                      : "border-[#dce8de] focus:border-[#7ed957]"
                  }`}
                >
                  <option value="">Pilih kategori transaksi</option>
                  {QRIS_TRANSACTION_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
            </>
          )}

          {/* STEP 2: REVIEW */}
          {step === "review" && (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#f7fbf6] border border-[#dce8de] space-y-3">
                <div className="flex justify-between items-center pb-3 border-b border-[#edf2ed]">
                  <div>
                    <span className="text-[10px] text-[#71858a] uppercase font-bold tracking-wider">
                      MERCHANT
                    </span>
                    <strong className="block font-display font-bold text-base text-[#022f3a]">
                      {merchantName}
                    </strong>
                    <span className="text-xs text-[#71858a]">{merchantLocation}</span>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-[#e1f5d8] text-[#1e783a] text-xs font-bold">
                    {category}
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-[#5e7779]">
                    <span>Total Tagihan</span>
                    <strong className="text-[#022f3a]">{formatIDR(bill)}</strong>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-[#009339]">
                      <span>Potongan Promo</span>
                      <strong>−{formatIDR(discount)}</strong>
                    </div>
                  )}
                  <div className="flex justify-between text-sm font-bold text-[#022f3a] pt-2 border-t border-[#edf2ed]">
                    <span>Total Pembayaran</span>
                    <strong className="text-[#009339] text-base font-display">
                      {formatIDR(payableAmount)}
                    </strong>
                  </div>
                </div>
              </div>

              {/* Rincian Alokasi Dana */}
              <div className="p-4 rounded-2xl bg-white border border-[#dce8de] space-y-2.5">
                <span className="text-[11px] font-bold text-[#49656a] uppercase tracking-wider block">
                  Alokasi Pemotongan Saldo
                </span>
                {selectedSourceIds.map((sId) => {
                  const src = sources.find((s) => s.id === sId);
                  const amt = allocations[sId] || 0;
                  return (
                    <div
                      key={sId}
                      className="flex items-center justify-between p-2.5 rounded-xl bg-[#fbfdf9] border border-[#edf2ed]"
                    >
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center text-[10px] font-black ${getSourceBg(
                            sId
                          )}`}
                        >
                          {getSourceInitial(sId)}
                        </div>
                        <span className="text-xs font-bold text-[#022f3a]">
                          {src?.name || sId}
                        </span>
                      </div>
                      <strong className="text-xs font-mono font-bold text-[#022f3a]">
                        {formatIDR(amt)}
                      </strong>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 3: PIN ENTRY */}
          {step === "pin" && (
            <div className="py-4 space-y-6 flex flex-col items-center">
              <div className="text-center">
                <h3 className="font-display font-bold text-lg text-[#022f3a]">
                  Masukkan 6 Digit PIN
                </h3>
                <p className="text-xs text-[#71858a] mt-1">
                  PIN keamanan U-LET untuk mengonfirmasi pembayaran sebesar{" "}
                  <strong className="text-[#009339]">{formatIDR(payableAmount)}</strong>
                </p>
              </div>

              {/* 6 Digit PIN Circles */}
              <div className="flex items-center justify-center gap-3 my-2">
                {[0, 1, 2, 3, 4, 5].map((i) => {
                  const isFilled = pin.length > i;
                  return (
                    <div
                      key={i}
                      className={`w-4 h-4 rounded-full transition-all duration-200 ${
                        isFilled
                          ? "bg-[#009339] scale-110 shadow-xs"
                          : "border-2 border-[#c6d7ca] bg-[#fbfdf9]"
                      }`}
                    />
                  );
                })}
              </div>

              {/* Error Feedback */}
              {pinError && (
                <div className="p-2.5 rounded-xl bg-[#fff0ef] border border-[#fbd2d0] text-[#b5423d] text-xs text-center font-bold animate-shake">
                  {pinError}
                </div>
              )}

              {/* Numeric Keypad */}
              <div className="grid grid-cols-3 gap-2.5 w-full max-w-[280px]">
                {["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "del"].map(
                  (key) => {
                    const isSpecial = key === "clear" || key === "del";
                    return (
                      <button
                        key={key}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => handlePinKey(key)}
                        className={`h-12 rounded-xl font-display font-extrabold text-base transition-all cursor-pointer flex items-center justify-center ${
                          isSpecial
                            ? "bg-[#f1f5ef] text-[#5e7779] hover:bg-[#e4ede1]"
                            : "bg-[#edf5e8] text-[#022f3a] hover:bg-[#7ed957] hover:text-[#022f3a] shadow-xs active:scale-95"
                        }`}
                      >
                        {key === "clear" ? (
                          <span className="text-xs font-bold">Hapus</span>
                        ) : key === "del" ? (
                          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0 2-2z" />
                            <line x1="18" y1="9" x2="12" y2="15" />
                            <line x1="12" y1="9" x2="18" y2="15" />
                          </svg>
                        ) : (
                          key
                        )}
                      </button>
                    );
                  }
                )}
              </div>
            </div>
          )}

          {/* STEP 4: RECEIPT */}
          {step === "result" && receipt && (
            <div className="space-y-4">
              <div className="p-5 rounded-2xl bg-gradient-to-b from-[#f2faf0] to-white border border-[#dce8de] text-center space-y-3">
                <div className="w-14 h-14 rounded-full bg-[#e1f5d8] text-[#009339] mx-auto flex items-center justify-center">
                  <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>

                <div>
                  <h3 className="font-display font-extrabold text-lg text-[#022f3a]">
                    Pembayaran Berhasil!
                  </h3>
                  <p className="text-xs text-[#71858a]">
                    Transaksi QRIS Anda telah diproses dan diverifikasi.
                  </p>
                </div>

                <strong className="block font-display font-extrabold text-2xl text-[#009339]">
                  {formatIDR(receipt.totalPaid)}
                </strong>

                <div className="pt-3 border-t border-[#edf2ed] space-y-2 text-left text-xs">
                  <div className="flex justify-between text-[#71858a]">
                    <span>Nomor Transaksi</span>
                    <strong className="font-mono text-[#022f3a]">{receipt.referenceNumber}</strong>
                  </div>
                  <div className="flex justify-between text-[#71858a]">
                    <span>Waktu</span>
                    <span className="text-[#022f3a]">{receipt.transactionDate}</span>
                  </div>
                  <div className="flex justify-between text-[#71858a]">
                    <span>Merchant</span>
                    <strong className="text-[#022f3a]">{receipt.merchantName}</strong>
                  </div>
                  <div className="flex justify-between text-[#71858a]">
                    <span>Kategori</span>
                    <span className="text-[#022f3a]">{receipt.category}</span>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#edf2ed] text-left">
                  <span className="text-[11px] font-bold text-[#49656a] uppercase block mb-1.5">
                    Sumber Dana Digunakan
                  </span>
                  {receipt.allocations.map((a, i) => (
                    <div key={i} className="flex justify-between text-xs py-1">
                      <span className="text-[#5e7779]">{a.sourceName}</span>
                      <strong className="font-mono text-[#022f3a]">{formatIDR(a.amount)}</strong>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>

        {/* ======================================================== */}
        {/* FOOTER (Stay at Bottom - WF 11) */}
        {/* ======================================================== */}
        <footer className="sticky bottom-0 z-20 bg-white/95 backdrop-blur-md p-4 border-t border-[#edf2ed] space-y-2.5">
          {/* Validation Notice above the CTA button (WF 11) */}
          {step === "payment" && validationMessage && (
            <div className="p-3 rounded-xl bg-white border-l-4 border-l-[#e75d58] border border-[#edf2ed] shadow-sm flex items-start gap-2.5 animate-slideDown">
              <span className="text-[#e75d58] font-black text-sm">⚠</span>
              <p className="text-xs text-[#b5423d] font-medium leading-snug">
                {validationMessage}
              </p>
            </div>
          )}

          {step === "payment" && (
            <button
              type="button"
              onClick={handleProceedToReview}
              className={`w-full py-3.5 px-4 rounded-xl font-display font-extrabold text-sm transition-all cursor-pointer flex items-center justify-center gap-2 ${
                isFormValid
                  ? "bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] shadow-lg shadow-[#7ed957]/30"
                  : "bg-[#7ed957]/60 text-[#022f3a]/70 cursor-pointer"
              }`}
            >
              <span>Bayar</span>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          )}

          {step === "review" && (
            <button
              type="button"
              onClick={() => setStep("pin")}
              className="w-full py-3.5 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] font-display font-extrabold text-sm transition-all cursor-pointer shadow-lg shadow-[#7ed957]/30 flex items-center justify-center gap-2"
            >
              <span>Lanjut ke PIN Keamanan</span>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </button>
          )}

          {step === "result" && (
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleDownloadReceipt}
                className="py-3 px-4 rounded-xl border border-[#dce8de] bg-white hover:bg-[#f3f8f1] text-[#022f3a] font-display font-bold text-xs transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <svg className="w-4 h-4 text-[#009339]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3" />
                </svg>
                <span>Unduh Bukti (PNG)</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] font-display font-extrabold text-xs transition-all cursor-pointer shadow-md shadow-[#7ed957]/20 flex items-center justify-center"
              >
                Selesai
              </button>
            </div>
          )}
        </footer>
      </div>
    </div>
  );
};
