"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  FundingBreakdownItem,
  FundingMode,
  MultiAllocationMap,
  SelectedSourcesMap,
  TopupReceiptData,
  TopupSourceItem,
  TopupStep,
} from "../types";
import { Step1Detail } from "./Step1Detail";
import { Step2Funding } from "./Step2Funding";
import { Step3Review } from "./Step3Review";
import { Step4Pin } from "./Step4Pin";
import { Step5Result } from "./Step5Result";

interface TopupContainerProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

export const TopupContainer: React.FC<TopupContainerProps> = ({
  isOpen = true,
  onClose,
  onSuccess,
}) => {
  const router = useRouter();

  // Navigation & Step State
  const [step, setStep] = useState<TopupStep>("detail");

  // User & Data State
  const [userId, setUserId] = useState<string>("user-demo-id");
  const [userPhone, setUserPhone] = useState<string>("");
  const [currentBalance, setCurrentBalance] = useState<number>(0);
  const [sources, setSources] = useState<TopupSourceItem[]>([]);

  // Form State
  const [amount, setAmount] = useState<number | string>(50000);
  const [mode, setMode] = useState<FundingMode>("multi");
  const [singleSource, setSingleSource] = useState<string>("");
  const [selectedSources, setSelectedSources] = useState<SelectedSourcesMap>({});
  const [allocations, setAllocations] = useState<MultiAllocationMap>({});

  // Result & Receipt State
  const [receipt, setReceipt] = useState<TopupReceiptData | null>(null);

  // Toast State
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      router.push("/dashboard");
    }
  };

  // Muat data dompet internal dan sumber dana eksternal dari API
  useEffect(() => {
    let uid = "user-demo-id";
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("u_let_user");
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed.id) uid = parsed.id;
          if (parsed.nomor_hp || parsed.nomorHp) {
            setUserPhone(parsed.nomor_hp || parsed.nomorHp);
          }
        } catch (e) {
          console.warn("Gagal parsing u_let_user:", e);
        }
      }
    }
    setUserId(uid);

    const loadData = async () => {
      try {
        const res = await fetch(`/api/topup?userId=${uid}`);
        if (res.ok) {
          const json = await res.json();
          if (json.internalWallet) {
            setCurrentBalance(json.internalWallet.balance);
          }
          if (json.userPhone) {
            setUserPhone(json.userPhone);
          }
          if (json.sources && json.sources.length > 0) {
            setSources(json.sources);
            setSingleSource(json.sources[0].id);

            // Inisialisasi pilihan sumber dana multi-payment secara merata / default
            const initialSelected: SelectedSourcesMap = {};
            const initialAlloc: MultiAllocationMap = {};

            // Default: centang 2 sumber pertama
            json.sources.slice(0, 2).forEach((s: TopupSourceItem, idx: number) => {
              initialSelected[s.id] = true;
              initialAlloc[s.id] = idx === 0 ? 25000 : 25000;
            });

            setSelectedSources(initialSelected);
            setAllocations(initialAlloc);
          }
        }
      } catch (err) {
        console.error("Gagal memuat data top up:", err);
      }
    };

    if (isOpen) {
      loadData();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Header Back Button Logic (WF 10)
  // Ditampilkan pada: funding, review, pin.
  // Tidak ditampilkan pada: detail, success, failed.
  const canShowHeaderBack =
    step === "funding" || step === "review" || step === "pin";

  const handleHeaderBack = () => {
    if (step === "funding") {
      setStep("detail");
    } else if (step === "review") {
      setStep("funding");
    } else if (step === "pin") {
      setStep("review");
    }
  };

  // Step Indicators & Subtitles
  const getStageBadge = () => {
    switch (step) {
      case "detail":
        return "Tahap 1 / 3 • Detail Nominal";
      case "funding":
        return mode === "single"
          ? "Tahap 2 / 3 • Sumber Tunggal"
          : "Tahap 2 / 3 • Multi-Payment";
      case "review":
        return "Tahap 3 / 3 • Ringkasan";
      case "pin":
        return "Keamanan • PIN Transaksi";
      case "success":
        return "Top Up Berhasil";
      case "failed":
        return "Top Up Dibatalkan";
      default:
        return "Top Up U-LET";
    }
  };

  // Susun breakdown sumber dana untuk review & receipt
  const getFundingBreakdown = (): FundingBreakdownItem[] => {
    const numAmount = Number(amount) || 0;
    if (mode === "single") {
      const src = sources.find((s) => s.id === singleSource);
      return [
        {
          sourceId: singleSource,
          name: src?.name || singleSource || "Sumber Dana Eksternal",
          amount: numAmount,
        },
      ];
    }
    return sources
      .filter((s) => selectedSources[s.id] && Number(allocations[s.id]) > 0)
      .map((s) => ({
        sourceId: s.id,
        name: s.name,
        amount: Number(allocations[s.id]),
      }));
  };

  // Step 4: Submission of PIN to backend
  const handleSubmitPin = async (pin: string, simulateFailure: boolean) => {
    const numAmount = Number(amount) || 0;
    const breakdown = getFundingBreakdown();

    const payload = {
      userId,
      amount: numAmount,
      mode,
      singleSource: mode === "single" ? singleSource : undefined,
      allocations:
        mode === "multi"
          ? breakdown.map((b) => ({
              sourceId: b.sourceId,
              sourceName: b.name,
              allocatedAmount: b.amount,
            }))
          : undefined,
      pin,
      simulateFailure,
    };

    const res = await fetch("/api/topup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const json = await res.json();

    if (!res.ok) {
      showToast(json.error || "Gagal memproses PIN keamanan.");
      throw new Error(json.error || "Gagal memproses transaksi top up");
    }

    if (json.receipt) {
      setReceipt(json.receipt);
      if (json.newBalance !== undefined) {
        setCurrentBalance(json.newBalance);
      }
      setStep(json.receipt.success ? "success" : "failed");

      if (json.receipt.success && onSuccess) {
        onSuccess();
      }
    }
  };

  // Handler Top Up Lagi (Reset State)
  const handleTopupAgain = () => {
    setStep("detail");
    setAmount(50000);
    setReceipt(null);
    setMode("multi");
  };

  return (
    <div
      id="topupRoot"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 overflow-y-auto bg-[#022329]/60 backdrop-blur-md animate-fadeIn"
    >
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[60] px-5 py-3 rounded-2xl bg-[#073d44] text-white text-xs font-bold shadow-2xl border border-white/10 animate-bounce text-center"
        >
          {toastMessage}
        </div>
      )}

      {/* Main Top Up Modal Shell (WF 10) */}
      <section
        className="transfer-shell w-full max-w-[760px] max-h-[92vh] bg-white rounded-3xl shadow-2xl border border-[#dfe8e2] overflow-hidden flex flex-col my-auto relative"
        role="dialog"
        aria-modal="true"
        aria-label="Top Up Saldo U-LET"
      >
        {/* Header Top Up (Stay at Top / Non-Scroll) */}
        <header className="panel-top p-5 sm:px-7 sm:py-5 border-b border-[#edf3ee] bg-gradient-to-r from-white via-[#fbfef9] to-white flex-shrink-0">
          <div className="top-line flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              {/* Back Button (WF 10) */}
              {canShowHeaderBack ? (
                <button
                  type="button"
                  onClick={handleHeaderBack}
                  className="w-8 h-8 rounded-xl border border-[#dce8df] bg-[#f8fbf6] hover:bg-[#edf5eb] text-[#244b50] flex items-center justify-center transition-all cursor-pointer"
                  title="Kembali ke tahap sebelumnya"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="m15 18-6-6 6-6" />
                  </svg>
                </button>
              ) : (
                <span className="w-2" />
              )}

              <div className="brand-label flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-wider text-[#4c7774]">
                <span className="w-2 h-2 rounded-full bg-[#7ed957] shadow-[0_0_0_3px_rgba(126,217,87,0.2)]"></span>
                <span>U-LET ISI SALDO</span>
              </div>
            </div>

            {/* Close Button (X) (WF 10) */}
            <button
              type="button"
              onClick={handleClose}
              className="w-8 h-8 rounded-xl border border-[#e2ebe4] bg-white text-[#53706e] hover:bg-[#f0f8ed] hover:border-[#c5dfbd] flex items-center justify-center transition-all cursor-pointer shadow-xs"
              title="Tutup Modal"
              aria-label="Tutup Modal"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="header-copy mt-3 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#022f3a] font-display tracking-tight">
                Top Up Saldo
              </h1>
              <p className="text-xs text-[#6e8588] mt-0.5 line-clamp-1">
                Isi saldo dompet digital U-LET melalui rekening atau e-wallet eksternal.
              </p>
            </div>

            <div className="stage-badge self-start sm:self-auto rounded-full bg-[#eff8eb] text-[#367b39] border border-[#dcedd4] px-3 py-1 text-[10px] font-bold tracking-wide">
              {getStageBadge()}
            </div>
          </div>
        </header>

        {/* Scrollable Content Container (WF 10) */}
        <main
          id="panelScroll"
          className="panel-scroll flex-1 overflow-y-auto p-5 sm:p-7 max-h-[calc(92vh-130px)]"
        >
          {/* Step 1: Detail Top Up */}
          {step === "detail" && (
            <Step1Detail
              currentBalance={currentBalance}
              amount={amount}
              setAmount={setAmount}
              onCancel={handleClose}
              onProceed={() => setStep("funding")}
              showToast={showToast}
            />
          )}

          {/* Step 2: Pemilihan Sumber Dana (Single Source & Multi-Payment) */}
          {step === "funding" && (
            <Step2Funding
              sources={sources}
              requiredAmount={Number(amount) || 0}
              mode={mode}
              setMode={setMode}
              singleSource={singleSource}
              setSingleSource={setSingleSource}
              selectedSources={selectedSources}
              setSelectedSources={setSelectedSources}
              allocations={allocations}
              setAllocations={setAllocations}
              onBack={() => setStep("detail")}
              onProceed={() => setStep("review")}
              showToast={showToast}
            />
          )}

          {/* Step 3: Ringkasan Transaksi */}
          {step === "review" && (
            <Step3Review
              amount={Number(amount) || 0}
              userPhone={userPhone}
              mode={mode}
              fundingBreakdown={getFundingBreakdown()}
              onBack={() => setStep("funding")}
              onProceed={() => setStep("pin")}
            />
          )}

          {/* Step 4: Konfirmasi PIN */}
          {step === "pin" && (
            <Step4Pin
              amount={Number(amount) || 0}
              onBack={() => setStep("review")}
              onSubmitPin={handleSubmitPin}
              showToast={showToast}
            />
          )}

          {/* Step 5: Bukti Top Up (Success / Failed) */}
          {(step === "success" || step === "failed") && receipt && (
            <Step5Result
              receipt={receipt}
              onClose={handleClose}
              onAgain={handleTopupAgain}
              showToast={showToast}
            />
          )}
        </main>
      </section>
    </div>
  );
};

export default TopupContainer;
