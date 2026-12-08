"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Download, Loader2, X } from "lucide-react";
import { readClientSession } from "@/lib/client-session";
import {
  WithdrawMethodOption,
  WithdrawStep,
  WithdrawTransactionItem,
} from "../types";
import { Step1WithdrawMethod } from "./Step1WithdrawMethod";
import { Step2WithdrawAmount } from "./Step2WithdrawAmount";
import { Step3WithdrawReview } from "./Step3WithdrawReview";
import { Step4WithdrawPin } from "./Step4WithdrawPin";
import { Step5WithdrawCode } from "./Step5WithdrawCode";
import {
  Step6WithdrawResult,
  triggerWithdrawReceiptDownload,
} from "./Step6WithdrawResult";

interface WithdrawContainerProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

export const WithdrawContainer: React.FC<WithdrawContainerProps> = ({
  isOpen = true,
  onClose,
  onSuccess,
}) => {
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);
  const receiptRef = useRef<HTMLDivElement>(null);

  const [userId, setUserId] = useState<string>("user-demo-id");
  const [userProfile, setUserProfile] = useState<{
    id: string;
    fullName: string;
    isDemo: boolean;
  }>({
    id: "",
    fullName: "Pengguna U-LET",
    isDemo: false,
  });

  const [mainBalance, setMainBalance] = useState<number>(0);
  const [methods, setMethods] = useState<WithdrawMethodOption[]>([]);
  const [recentTransactions, setRecentTransactions] = useState<
    WithdrawTransactionItem[]
  >([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isCheckingPartner, setIsCheckingPartner] = useState<boolean>(false);

  const [step, setStep] = useState<WithdrawStep>("method");
  const [selectedMethod, setSelectedMethod] =
    useState<WithdrawMethodOption | null>(null);
  const [amountStr, setAmountStr] = useState<string>("");
  const [reviewTimestampIso, setReviewTimestampIso] = useState<string>("");
  const [pin, setPin] = useState<string>("");
  const [pinError, setPinError] = useState<string>("");
  const [simulateFailed, setSimulateFailed] = useState<boolean>(false);
  const [activeTx, setActiveTx] = useState<WithdrawTransactionItem | null>(
    null
  );
  const [remainingMs, setRemainingMs] = useState<number>(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const resolvingExpiryRef = useRef<boolean>(false);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2800);
  }, []);

  const loadBootstrap = useCallback(async (uid: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/withdraw?userId=${encodeURIComponent(uid)}`
      );
      const json = await res.json();
      if (json.success && json.data) {
        setUserProfile(json.data.user);
        setMainBalance(Number(json.data.mainBalance || 0));
        setMethods(json.data.methods || []);
        setRecentTransactions(json.data.recentTransactions || []);
      }
    } catch (err) {
      console.error("Gagal memuat layanan Withdraw:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      const session = readClientSession();
      const uid = session.userId || "user-demo-id";
      setUserId(uid);
      void loadBootstrap(uid);
    }, 0);
    return () => clearTimeout(timer);
  }, [isOpen, loadBootstrap]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [step]);

  const handleResolveExpired = useCallback(
    async (
      txToResolve: WithdrawTransactionItem,
      options?: { partnerProcessing?: boolean; forceExpire?: boolean }
    ) => {
      if (resolvingExpiryRef.current) return;
      resolvingExpiryRef.current = true;
      setIsCheckingPartner(true);

      try {
        await new Promise((r) => setTimeout(r, 900));
        const res = await fetch("/api/withdraw", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "resolve-expired",
            userId: userProfile.id || userId,
            transactionId: txToResolve.id,
            partnerProcessing: Boolean(options?.partnerProcessing),
            forceExpire: Boolean(options?.forceExpire),
          }),
        });
        const json = await res.json();
        if (res.ok && json.success && json.data) {
          setMainBalance(Number(json.data.mainBalance || 0));
          setRecentTransactions(json.data.recentTransactions || []);
          setActiveTx(json.data.transaction);
          if (json.data.transaction.status === "SUCCESS") {
            setStep("success");
            onSuccess?.();
          } else {
            onSuccess?.();
          }
        }
      } catch (err) {
        console.error("Gagal memproses kedaluwarsa kode withdraw:", err);
      } finally {
        setIsCheckingPartner(false);
        resolvingExpiryRef.current = false;
      }
    },
    [onSuccess, userId, userProfile.id]
  );

  // Countdown & natural expiry watcher for active PENDING code (BR-04, BR-06)
  useEffect(() => {
    if (step !== "code" || !activeTx || activeTx.status !== "PENDING") {
      return;
    }

    const syncCountdown = () => {
      const left = new Date(activeTx.expiresAt).getTime() - Date.now();
      setRemainingMs(Math.max(0, left));
      if (left <= 0 && !resolvingExpiryRef.current) {
        void handleResolveExpired(activeTx);
      }
    };

    const initialTimer = setTimeout(syncCountdown, 0);
    const interval = setInterval(syncCountdown, 1000);
    const onFocusOrVisible = () => {
      if (document.visibilityState === "visible") {
        syncCountdown();
      }
    };

    window.addEventListener("focus", onFocusOrVisible);
    document.addEventListener("visibilitychange", onFocusOrVisible);

    return () => {
      clearTimeout(initialTimer);
      clearInterval(interval);
      window.removeEventListener("focus", onFocusOrVisible);
      document.removeEventListener("visibilitychange", onFocusOrVisible);
    };
  }, [activeTx, handleResolveExpired, step]);

  if (!isOpen) return null;

  const numericAmount = Number(amountStr || 0);
  const totalNeeded = numericAmount + (selectedMethod?.adminFee || 0);
  const amountValid =
    Boolean(selectedMethod) &&
    Number.isSafeInteger(numericAmount) &&
    numericAmount > 0 &&
    numericAmount <= (selectedMethod?.maxAmount ?? 10_000_000) &&
    totalNeeded <= mainBalance;

  const resetAllFlow = () => {
    setSelectedMethod(null);
    setAmountStr("");
    setPin("");
    setPinError("");
    setSimulateFailed(false);
    setActiveTx(null);
    setRemainingMs(0);
    setIsCheckingPartner(false);
  };

  const handleClose = () => {
    resetAllFlow();
    setStep("method");
    if (onClose) onClose();
    else router.push("/dashboard");
  };

  const handleBack = () => {
    setPin("");
    setPinError("");
    switch (step) {
      case "amount":
        setSelectedMethod(null);
        setAmountStr("");
        setStep("method");
        break;
      case "review":
        setStep("amount");
        break;
      case "pin":
        setStep("review");
        break;
      default:
        break;
    }
  };

  const handleSubmitPin = async () => {
    if (pin.length !== 6 || !selectedMethod || !amountValid || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setPinError("");

    try {
      const res = await fetch("/api/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create",
          userId: userProfile.id || userId,
          methodCode: selectedMethod.code,
          amount: numericAmount,
          pin,
          simulateFailed,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "PIN tidak sesuai. Silakan coba kembali.");
      }

      const data = json.data;
      setMainBalance(Number(data.mainBalance || 0));
      setRecentTransactions(data.recentTransactions || []);
      setActiveTx(data.transaction);
      setPin("");

      if (data.transaction.status === "FAILED") {
        setStep("failed");
      } else {
        const left =
          new Date(data.transaction.expiresAt).getTime() - Date.now();
        setRemainingMs(Math.max(0, left));
        setStep("code");
        onSuccess?.();
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "PIN tidak sesuai. Silakan coba kembali.";
      setPin("");
      setPinError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDisbursement = async () => {
    if (!activeTx || isSubmitting || isCheckingPartner) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "confirm-disbursement",
          userId: userProfile.id || userId,
          transactionId: activeTx.id,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal memeriksa status penarikan.");
      }

      const data = json.data;
      setMainBalance(Number(data.mainBalance || 0));
      setRecentTransactions(data.recentTransactions || []);
      setActiveTx(data.transaction);
      if (data.transaction.status === "SUCCESS") {
        setStep("success");
        onSuccess?.();
      } else {
        showToast("Status transaksi diperbarui.");
      }
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal memeriksa status kode."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelActiveWithdraw = async () => {
    if (!activeTx || isSubmitting || isCheckingPartner) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "cancel",
          userId: userProfile.id || userId,
          transactionId: activeTx.id,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal membatalkan penarikan.");
      }
      const data = json.data;
      setMainBalance(Number(data.mainBalance || 0));
      setRecentTransactions(data.recentTransactions || []);
      setActiveTx(null);
      setStep("review");
      onSuccess?.();
      showToast("Withdraw dibatalkan dan saldo dikembalikan.");
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : "Gagal membatalkan transaksi."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyCode = async () => {
    if (!activeTx || activeTx.status !== "PENDING") return;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(activeTx.transactionCode);
      }
      showToast("Kode transaksi berhasil disalin.");
    } catch {
      showToast("Salin manual: " + activeTx.transactionCode);
    }
  };

  const showBack = ["amount", "review", "pin"].includes(step);
  const showFooter = step !== "method" && !isCheckingPartner;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#022f3a]/55 backdrop-blur-xs p-0 sm:p-4 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Withdraw U-LET"
    >
      <section className="relative flex flex-col w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-[880px] bg-white sm:rounded-[28px] shadow-[0_24px_64px_rgba(2,47,58,0.22)] border border-[#dce8de] overflow-hidden">
        {/* Stay-at-top Header */}
        <header className="shrink-0 grid grid-cols-[100px_1fr_100px] items-center px-4 sm:px-6 h-[64px] border-b border-[#e8f0e9] bg-white">
          <div className="flex items-center">
            {showBack && (
              <button
                type="button"
                onClick={handleBack}
                className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[13.5px] font-semibold text-[#022f3a] hover:bg-[#f2f7f3] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </button>
            )}
          </div>

          <span className="text-center font-raleway text-[16px] sm:text-[17px] font-extrabold text-[#022f3a] tracking-tight">
            Withdraw
          </span>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleClose}
              aria-label="Tutup"
              title="Tutup"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#dce8de] text-[#022f3a] hover:bg-[#f2f7f3] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 sm:px-7 py-5 sm:py-6 bg-[#fcfefd]"
        >
          {isLoading ? (
            <div className="flex flex-col items-center justify-center py-20 text-[#5c7579]">
              <Loader2 className="w-8 h-8 animate-spin text-[#009339] mb-3" />
              <p className="text-[14px] font-medium">
                Memuat layanan Withdraw...
              </p>
            </div>
          ) : (
            <>
              {step === "method" && (
                <Step1WithdrawMethod
                  mainBalance={mainBalance}
                  methods={methods}
                  recentTransactions={recentTransactions}
                  onSelectMethod={(method) => {
                    setSelectedMethod(method);
                    setAmountStr("");
                    setStep("amount");
                  }}
                  onInspectTransaction={(txItem) => {
                    setActiveTx(txItem);
                    const left =
                      new Date(txItem.expiresAt).getTime() - Date.now();
                    setRemainingMs(Math.max(0, left));
                    setStep("code");
                  }}
                />
              )}

              {step === "amount" && selectedMethod && (
                <Step2WithdrawAmount
                  mainBalance={mainBalance}
                  method={selectedMethod}
                  amountStr={amountStr}
                  onAmountChange={setAmountStr}
                  onChangeMethod={() => {
                    setSelectedMethod(null);
                    setAmountStr("");
                    setStep("method");
                  }}
                />
              )}

              {step === "review" && selectedMethod && (
                <Step3WithdrawReview
                  method={selectedMethod}
                  amount={numericAmount}
                  reviewTimestampIso={reviewTimestampIso}
                />
              )}

              {step === "pin" && selectedMethod && (
                <Step4WithdrawPin
                  totalAmount={totalNeeded}
                  pin={pin}
                  pinError={pinError}
                  isDemo={userProfile.isDemo}
                  simulateFailed={simulateFailed}
                  isSubmitting={isSubmitting}
                  onPinChange={(nextPin) => {
                    setPin(nextPin);
                    if (pinError) setPinError("");
                  }}
                  onToggleFailed={setSimulateFailed}
                />
              )}

              {step === "code" && activeTx && (
                <Step5WithdrawCode
                  transaction={activeTx}
                  remainingMs={remainingMs}
                  isCheckingPartner={isCheckingPartner}
                  onCopyCode={handleCopyCode}
                  onStartNewWithdraw={() => {
                    resetAllFlow();
                    setStep("method");
                  }}
                  onSimulateExpire={(partnerProcessing) =>
                    void handleResolveExpired(activeTx, {
                      partnerProcessing,
                      forceExpire: true,
                    })
                  }
                />
              )}

              {(step === "success" || step === "failed") && activeTx && (
                <Step6WithdrawResult
                  transaction={activeTx}
                  receiptRef={receiptRef}
                />
              )}
            </>
          )}
        </div>

        {/* Sticky Footer Actions */}
        {showFooter && !isLoading && (
          <footer className="shrink-0 border-t border-[#e8f0e9] bg-white px-4 sm:px-6 py-3.5">
            {step === "amount" && (
              <div className="max-w-[640px] mx-auto grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleBack}
                  className="rounded-[14px] border border-[#cde0cf] bg-white hover:bg-[#f4faf3] text-[#022f3a] font-bold text-[14.5px] py-3 px-4 transition-all cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  disabled={!amountValid}
                  onClick={() => {
                    setReviewTimestampIso(new Date().toISOString());
                    setStep("review");
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] disabled:bg-[#dfe9e0] disabled:text-[#869c90] disabled:cursor-not-allowed text-[#022f3a] font-bold text-[14.5px] py-3 px-4 transition-all cursor-pointer"
                >
                  <span>Lanjutkan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === "review" && (
              <div className="max-w-[580px] mx-auto grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleBack}
                  className="rounded-[14px] border border-[#cde0cf] bg-white hover:bg-[#f4faf3] text-[#022f3a] font-bold text-[14.5px] py-3 px-4 transition-all cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPin("");
                    setPinError("");
                    setStep("pin");
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] text-[#022f3a] font-bold text-[14.5px] py-3 px-4 transition-all cursor-pointer"
                >
                  <span>Konfirmasi &amp; Tarik</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === "pin" && (
              <div className="max-w-[440px] mx-auto grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleBack}
                  className="rounded-[14px] border border-[#cde0cf] bg-white hover:bg-[#f4faf3] text-[#022f3a] font-bold text-[14.5px] py-3 px-4 transition-all cursor-pointer disabled:opacity-50"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  disabled={pin.length !== 6 || isSubmitting}
                  onClick={handleSubmitPin}
                  className="inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] disabled:bg-[#dfe9e0] disabled:text-[#869c90] disabled:cursor-not-allowed text-[#022f3a] font-bold text-[14.5px] py-3 px-4 transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Memproses...</span>
                    </>
                  ) : (
                    <span>Verifikasi PIN</span>
                  )}
                </button>
              </div>
            )}

            {step === "code" && activeTx && (
              <div className="max-w-[600px] mx-auto">
                {activeTx.refundStatus === "REFUNDED" ? (
                  <button
                    type="button"
                    onClick={() => {
                      resetAllFlow();
                      setStep("method");
                    }}
                    className="w-full rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] text-[#022f3a] font-bold text-[15px] py-3.5 px-5 transition-all cursor-pointer"
                  >
                    Withdraw Lagi
                  </button>
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleCancelActiveWithdraw}
                      className="rounded-[14px] border border-[#cde0cf] bg-white hover:bg-[#f4faf3] text-[#022f3a] font-bold text-[14.5px] py-3 px-4 transition-all cursor-pointer disabled:opacity-50"
                    >
                      Batalkan
                    </button>
                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={handleConfirmDisbursement}
                      className="inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] disabled:opacity-60 text-[#022f3a] font-bold text-[14.5px] py-3 px-4 transition-all cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Memeriksa...</span>
                        </>
                      ) : (
                        <>
                          <span>Periksa Status</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </div>
                )}
              </div>
            )}

            {step === "success" && activeTx && (
              <div className="max-w-[540px] mx-auto flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    resetAllFlow();
                    setStep("method");
                  }}
                  className="flex-1 rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] text-[#022f3a] font-bold text-[15px] py-3.5 px-5 transition-all cursor-pointer"
                >
                  Withdraw Lagi
                </button>
                <button
                  type="button"
                  aria-label="Unduh bukti transaksi"
                  title="Unduh bukti transaksi"
                  onClick={() =>
                    void triggerWithdrawReceiptDownload(
                      receiptRef.current,
                      activeTx
                    )
                  }
                  className="h-[50px] w-[50px] shrink-0 inline-flex items-center justify-center rounded-[14px] border border-[#cde0cf] bg-[#f4faf3] hover:bg-[#e5f5e2] text-[#022f3a] transition-all cursor-pointer"
                >
                  <Download className="w-5 h-5" />
                </button>
              </div>
            )}

            {step === "failed" && (
              <div className="max-w-[540px] mx-auto">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTx(null);
                    setPin("");
                    setPinError("");
                    setSimulateFailed(false);
                    setStep("pin");
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] text-[#022f3a] font-bold text-[15px] py-3.5 px-5 transition-all cursor-pointer"
                >
                  <span>Coba Lagi</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </footer>
        )}

        {/* Toast Feedback */}
        {toastMsg && (
          <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-30 rounded-full bg-[#022f3a] text-white text-[13px] font-medium px-4 py-2 shadow-lg">
            {toastMsg}
          </div>
        )}
      </section>
    </div>
  );
};
