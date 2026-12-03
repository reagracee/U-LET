"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ShieldAlert, ArrowRight } from "lucide-react";
import {
  BankProvider,
  EwalletProvider,
  FundingSource,
  MultiAllocationItem,
  TransferDestinationType,
  TransferFormData,
  TransferReceiptData,
  TransferStep,
} from "../types";
import { Step1Destination } from "./Step1Destination";
import { Step2Detail } from "./Step2Detail";
import { Step3ASingleSource } from "./Step3ASingleSource";
import { Step3BMultiPayment } from "./Step3BMultiPayment";
import { Step4Review } from "./Step4Review";
import { Step5Pin } from "./Step5Pin";
import { Step6Result } from "./Step6Result";
import { KycReminderStrip } from "@/modules/dashboard/components/KycReminderStrip";

interface TransferContainerProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

export const TransferContainer: React.FC<TransferContainerProps> = ({
  isOpen = true,
  onClose,
  onSuccess,
}) => {
  const router = useRouter();

  // Navigation & Step State
  const [step, setStep] = useState<TransferStep>("DESTINATION");
  const [destinationType, setDestinationType] = useState<TransferDestinationType>("BANK");

  // Providers & Sources State
  const [banks, setBanks] = useState<BankProvider[]>([]);
  const [ewallets, setEwallets] = useState<EwalletProvider[]>([]);
  const [sources, setSources] = useState<FundingSource[]>([]);
  const [userId, setUserId] = useState<string>("user-demo-id");
  const [statusKyc, setStatusKyc] = useState<boolean>(true);

  // Form Data State
  const [formData, setFormData] = useState<TransferFormData>({
    destinationType: "BANK",
    provider: "",
    targetNumber: "",
    recipientName: "",
    amount: 50000,
    category: "Kebutuhan Pokok",
    notes: "",
  });

  // Funding Strategy State
  const [paymentMethod, setPaymentMethod] = useState<"SINGLE" | "MULTI_PAYMENT">("SINGLE");
  const [selectedSourceId, setSelectedSourceId] = useState<string>("");
  const [allocations, setAllocations] = useState<MultiAllocationItem[]>([]);

  // Execution Result State
  const [receipt, setReceipt] = useState<TransferReceiptData | null>(null);

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Close handler: call onClose or route back
  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      router.push("/dashboard");
    }
  };

  // Load user & funding sources & providers from API
  useEffect(() => {
    let uid = "user-demo-id";
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("u_let_user");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.id) uid = parsed.id;
          if (parsed.status_kyc !== undefined) setStatusKyc(!!parsed.status_kyc);
          else if (parsed.statusKyc !== undefined) setStatusKyc(!!parsed.statusKyc);
        } catch (e) {
          console.warn("Gagal parsing u_let_user:", e);
        }
      }
    }
    setUserId(uid);

    const loadData = async () => {
      try {
        const res = await fetch(`/api/transfer?userId=${uid}`);
        if (res.ok) {
          const json = await res.json();
          if (json.banks) setBanks(json.banks);
          if (json.ewallets) setEwallets(json.ewallets);
          if (json.user && json.user.statusKyc !== undefined) {
            setStatusKyc(!!json.user.statusKyc);
          }
          if (json.sources && json.sources.length > 0) {
            setSources(json.sources);
            setSelectedSourceId(json.sources[0].id);

            // Set default multi allocations
            const initAlloc: MultiAllocationItem[] = json.sources.map((s: FundingSource, idx: number) => ({
              sourceId: s.id,
              sourceName: s.name,
              accountNumber: s.accountNumber || s.account,
              availableBalance: s.balance,
              allocatedAmount: 0,
              adminFee: 0,
              selected: idx === 0,
              aiSuggested: idx === 0,
            }));
            setAllocations(initAlloc);
          }
        }
      } catch (err) {
        console.error("Gagal mengambil data transfer:", err);
      }
    };

    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Step Header Information (WF 9)
  const getStepStageBadge = () => {
    switch (step) {
      case "DESTINATION":
        return "Tahap 1 / 4 • Pilih Tujuan";
      case "DETAIL":
        return "Tahap 2 / 4 • Detail Transfer";
      case "SINGLE_SOURCE":
        return "Tahap 3 / 4 • Sumber Dana";
      case "MULTI_PAYMENT":
        return "Tahap 3 / 4 • Multi-Payment AI";
      case "REVIEW":
        return "Tahap 4 / 4 • Konfirmasi";
      case "PIN":
        return "Keamanan • PIN Transaksi";
      case "RESULT":
        return receipt?.success ? "Transaksi Berhasil" : "Transaksi Dibatalkan";
      default:
        return "Transfer U-LET";
    }
  };

  const getStepSubtitle = () => {
    switch (step) {
      case "DESTINATION":
        return "Pilih jenis transaksi untuk memulai transfer dana dari akun U-LET Anda.";
      case "DETAIL":
        return destinationType === "BANK"
          ? "Lengkapi rekening bank tujuan dan nominal transaksi."
          : destinationType === "EWALLET"
            ? "Lengkapi penyedia e-wallet tujuan dan nominal transaksi."
            : "Kirim saldo instan ke sesama nomor akun pengguna U-LET.";
      case "SINGLE_SOURCE":
        return "Pilih satu rekening atau e-wallet utama untuk mendanai seluruh transaksi.";
      case "MULTI_PAYMENT":
        return "Atur pembagian saldo antar e-wallet & rekening sesuai rekomendasi optimal.";
      case "REVIEW":
        return "Periksa kembali rincian tujuan dan sumber dana sebelum otorisasi PIN.";
      case "PIN":
        return "Masukkan 6 digit PIN akun U-LET Anda untuk validasi keamanan enkripsi.";
      case "RESULT":
        return receipt?.success
          ? "Dana berhasil didebit dan diteruskan secara instan ke rekening tujuan."
          : "Proses transfer dibatalkan dengan pemulihan saldo otomatis (100% Rollback).";
      default:
        return "";
    }
  };

  // Back button in header (WF 9: Visible in DETAIL, SINGLE_SOURCE, MULTI_PAYMENT, REVIEW, PIN)
  const canShowHeaderBack =
    step === "DETAIL" ||
    step === "SINGLE_SOURCE" ||
    step === "MULTI_PAYMENT" ||
    step === "REVIEW" ||
    step === "PIN";

  const handleHeaderBack = () => {
    if (step === "DETAIL") {
      setStep("DESTINATION");
    } else if (step === "SINGLE_SOURCE" || step === "MULTI_PAYMENT") {
      setStep("DETAIL");
    } else if (step === "REVIEW") {
      if (destinationType === "ULET") {
        setStep("DETAIL");
      } else {
        setStep(paymentMethod === "SINGLE" ? "SINGLE_SOURCE" : "MULTI_PAYMENT");
      }
    } else if (step === "PIN") {
      setStep("REVIEW");
    }
  };

  // Step 1: Destination Selection
  const handleSelectDestination = (type: TransferDestinationType) => {
    setDestinationType(type);
    setFormData((prev) => ({
      ...prev,
      destinationType: type,
      provider: type === "ULET" ? "U-LET Vault" : "",
      targetNumber: "",
      recipientName: "",
    }));
    setStep("DETAIL");
  };

  // Step 2 -> Step 3A: Single Source
  const handleProceedSingleSource = () => {
    setPaymentMethod("SINGLE");
    if (!selectedSourceId && sources.length > 0) {
      setSelectedSourceId(sources[0].id);
    }
    setStep("SINGLE_SOURCE");
  };

  // Step 2 -> Step 3B: Multi-Payment (AI Allocation)
  const handleProceedMultiPayment = () => {
    setPaymentMethod("MULTI_PAYMENT");

    // Dynamic AI Allocation algorithm (greedy distribution by available balance)
    let remainingNeeded = formData.amount;
    const newAllocations: MultiAllocationItem[] = sources.map((s) => {
      let allocated = 0;
      let isSelected = false;

      if (remainingNeeded > 0 && s.balance > 0) {
        allocated = Math.min(s.balance, remainingNeeded);
        remainingNeeded -= allocated;
        isSelected = allocated > 0;
      }

      return {
        sourceId: s.id,
        sourceName: s.name,
        accountNumber: s.accountNumber || s.account,
        availableBalance: s.balance,
        allocatedAmount: allocated,
        adminFee: 0,
        selected: isSelected,
        aiSuggested: isSelected,
      };
    });

    setAllocations(newAllocations);
    setStep("MULTI_PAYMENT");
  };

  // Step 2 -> Step 4 for Antar U-LET
  const handleProceedUlet = () => {
    setPaymentMethod("SINGLE");
    const uletSource = sources.find((s) => s.isUlet || s.id === "ulet" || s.name.includes("U-LET")) || sources[0];
    if (uletSource) {
      setSelectedSourceId(uletSource.id);
    }
    setStep("REVIEW");
  };

  // Single Source Selected Name
  const singleSourceName =
    sources.find((s) => s.id === selectedSourceId)?.name || "Sumber Dana U-LET";

  // Step 5: PIN Submission & Backend Execution
  const handleSubmitPin = async (pin: string, simulateFailure: boolean) => {
    try {
      const payloadAllocations =
        paymentMethod === "SINGLE"
          ? [
            {
              sourceId: selectedSourceId,
              amount: formData.amount,
              allocatedAmount: formData.amount,
              sourceName: singleSourceName,
            },
          ]
          : allocations
            .filter((a) => a.selected && a.allocatedAmount > 0)
            .map((a) => ({
              sourceId: a.sourceId,
              amount: a.allocatedAmount,
              allocatedAmount: a.allocatedAmount,
              sourceName: a.sourceName,
            }));

      const res = await fetch("/api/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "execute",
          userId,
          destinationType: formData.destinationType,
          provider: formData.provider,
          targetNumber: formData.targetNumber,
          recipientName: formData.recipientName,
          amount: formData.amount,
          category: formData.category,
          notes: formData.notes,
          paymentMethod,
          pin,
          simulateFailure,
          allocations: payloadAllocations,
        }),
      });

      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Gagal memproses transaksi transfer.");
      }

      const receiptData = json.receipt || json.data;
      if (receiptData) {
        setReceipt(receiptData);
        setStep("RESULT");
        if (receiptData.success && onSuccess) {
          onSuccess();
        }
      }
    } catch (err: any) {
      showToast(err.message || "Gagal memproses PIN");
      throw err;
    }
  };

  // Reset transfer to start fresh
  const handleResetTransfer = () => {
    setStep("DESTINATION");
    setFormData({
      destinationType: "BANK",
      provider: "",
      targetNumber: "",
      recipientName: "",
      amount: 50000,
      category: "Kebutuhan Pokok",
      notes: "",
    });
    setReceipt(null);
  };

  return (
    <div
      id="transferRoot"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-[#022329]/60 backdrop-blur-md animate-fadeIn"
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[60] px-5 py-3 rounded-2xl bg-[#073d44] text-white text-xs font-bold shadow-2xl border border-white/10 animate-bounce"
        >
          {toastMessage}
        </div>
      )}

      {/* Main Transfer Modal Shell (WF 9) */}
      <div className="transfer-shell w-full max-w-[760px] max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-[#dfe8e2] overflow-hidden flex flex-col my-auto relative">
        {/* Header (Stay at Top / Non-Scroll) */}
        <div className="panel-top p-5 sm:px-7 sm:py-5 border-b border-[#edf3ee] bg-gradient-to-r from-white via-[#fbfef9] to-white flex-shrink-0">
          <div className="top-line flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {/* Back Button (WF 9) */}
              {canShowHeaderBack && (
                <button
                  type="button"
                  onClick={handleHeaderBack}
                  className="w-8 h-8 rounded-xl border border-[#dce8df] bg-[#f8fbf6] hover:bg-[#edf5eb] text-[#244b50] flex items-center justify-center transition-all cursor-pointer"
                  title="Kembali"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
              )}

              <div className="brand-label flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-[#4c7774]">
                <span className="w-2 h-2 rounded-full bg-[#7ed957] shadow-[0_0_0_3px_rgba(126,217,87,0.2)]"></span>
                <span>U-LET TRANSFER VAULT</span>
              </div>
            </div>

            {/* Close Button (WF 9) */}
            <button
              type="button"
              onClick={handleClose}
              className="w-8 h-8 rounded-xl border border-[#e2ebe4] bg-white text-[#53706e] hover:bg-[#f0f8ed] hover:border-[#c5dfbd] flex items-center justify-center transition-all cursor-pointer shadow-xs"
              title="Tutup Modal"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="header-copy mt-3 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#022f3a] font-display tracking-tight">
                Transfer Dana
              </h1>
              <p className="text-xs text-[#6e8588] mt-0.5 line-clamp-1">{getStepSubtitle()}</p>
            </div>

            <div className="stage-badge self-start sm:self-auto rounded-full bg-[#eff8eb] text-[#367b39] border border-[#dcedd4] px-3 py-1 text-[10px] font-bold tracking-wide">
              {getStepStageBadge()}
            </div>
          </div>
        </div>

        {/* Scrollable Content Body */}
        <div className="panel-scroll flex-1 overflow-y-auto p-5 sm:p-7 max-h-[calc(92vh-130px)]">
          {/* KYC Gate: Blokir transfer jika belum verifikasi KTP */}
          {!statusKyc ? (
            <div className="py-10 px-4 sm:px-6 text-center max-w-md mx-auto space-y-4 animate-fadeIn">
              <div className="w-16 h-16 rounded-3xl bg-[#fff2d6] text-[#b37400] border border-[#f5dfa6] grid place-items-center mx-auto shadow-sm">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-heading font-black text-xl text-[#022f3a]">
                  Akun Anda Belum Terverifikasi KTP
                </h3>
                <p className="text-xs text-[#6e8588] leading-relaxed mt-2">
                  Verifikasi identitas resmi Anda diperlukan untuk mengakses fitur transfer dana antar rekening dan e-wallet.
                </p>
              </div>
              <div className="pt-3 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    handleClose();
                    router.push("/verifikasi-ktp");
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-extrabold shadow-md shadow-[#7ed957]/20 transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                >
                  <span>Verifikasi Identitas Sekarang</span>
                  <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                </button>
                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full py-2.5 px-4 rounded-xl border border-[#dce8de] bg-white text-xs font-bold text-[#6a8083] hover:bg-[#f7faf6] transition-colors"
                >
                  Kembali ke Dashboard
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Step 1: Destination Selection */}
              {step === "DESTINATION" && (
                <Step1Destination onSelectDestination={handleSelectDestination} />
              )}

              {/* Step 2: Transfer Details */}
              {step === "DETAIL" && (
                <Step2Detail
                  userId={userId}
                  destinationType={destinationType}
                  banks={banks}
                  ewallets={ewallets}
                  formData={formData}
                  setFormData={setFormData}
                  onBack={() => setStep("DESTINATION")}
                  onProceedSingleSource={handleProceedSingleSource}
                  onProceedMultiPayment={handleProceedMultiPayment}
                  onProceedUlet={handleProceedUlet}
                  showToast={showToast}
                />
              )}

              {/* Step 3A: Single Source Selection */}
              {step === "SINGLE_SOURCE" && (
                <Step3ASingleSource
                  sources={sources}
                  requiredAmount={formData.amount}
                  selectedSourceId={selectedSourceId}
                  onSelectSourceId={setSelectedSourceId}
                  onBack={() => setStep("DETAIL")}
                  onProceed={() => setStep("REVIEW")}
                />
              )}

              {/* Step 3B: Multi-Payment AI Allocation */}
              {step === "MULTI_PAYMENT" && (
                <Step3BMultiPayment
                  requiredAmount={formData.amount}
                  allocations={allocations}
                  setAllocations={setAllocations}
                  onBack={() => setStep("DETAIL")}
                  onProceed={() => setStep("REVIEW")}
                  showToast={showToast}
                />
              )}

              {/* Step 4: Transfer Review */}
              {step === "REVIEW" && (
                <Step4Review
                  formData={formData}
                  paymentMethod={paymentMethod}
                  singleSourceName={singleSourceName}
                  allocations={allocations}
                  onBack={() => {
                    if (destinationType === "ULET") {
                      setStep("DETAIL");
                    } else {
                      setStep(paymentMethod === "SINGLE" ? "SINGLE_SOURCE" : "MULTI_PAYMENT");
                    }
                  }}
                  onProceedToPin={() => setStep("PIN")}
                />
              )}

              {/* Step 5: PIN Confirmation */}
              {step === "PIN" && (
                <Step5Pin
                  amount={formData.amount}
                  onBack={() => setStep("REVIEW")}
                  onSubmitPin={handleSubmitPin}
                  showToast={showToast}
                />
              )}

              {/* Step 6: Receipt & Result */}
              {step === "RESULT" && receipt && (
                <Step6Result
                  receipt={receipt}
                  onReset={handleResetTransfer}
                  onClose={handleClose}
                  showToast={showToast}
                />
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default TransferContainer;
