"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Download, X } from "lucide-react";
import { UletLoader } from "@/components/brand";
import { readClientSession } from "@/lib/client-session";
import {
  DonasiFundingSource,
  DonasiHistoryRecord,
  DonasiProgramItem,
  DonasiStep,
} from "../types";
import { downloadDonasiCertificatePng } from "../utils/donasi-helpers";
import { Step1DonasiHome } from "./Step1DonasiHome";
import { Step2ADonasiPrograms } from "./Step2ADonasiPrograms";
import { Step2BDonasiHistory } from "./Step2BDonasiHistory";
import { Step3DonasiAmount } from "./Step3DonasiAmount";
import { Step4DonasiFunding } from "./Step4DonasiFunding";
import { Step5DonasiReview } from "./Step5DonasiReview";
import { Step6DonasiPin } from "./Step6DonasiPin";
import {
  Step7DonasiResult,
  triggerDonasiReceiptDownload,
} from "./Step7DonasiResult";

interface DonasiPohonContainerProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

export const DonasiPohonContainer: React.FC<DonasiPohonContainerProps> = ({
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

  const [programs, setPrograms] = useState<DonasiProgramItem[]>([]);
  const [sources, setSources] = useState<DonasiFundingSource[]>([]);
  const [history, setHistory] = useState<DonasiHistoryRecord[]>([]);
  const [summary, setSummary] = useState({
    totalAccumulated: 0,
    successCount: 0,
    distributedCount: 0,
  });

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [isExportingCert, setIsExportingCert] = useState<boolean>(false);

  const [step, setStep] = useState<DonasiStep>("home");
  const [selectedProgram, setSelectedProgram] =
    useState<DonasiProgramItem | null>(null);
  const [amountStr, setAmountStr] = useState<string>("");
  const [selectedSourceId, setSelectedSourceId] = useState<string>("");
  const [reviewTimestampIso, setReviewTimestampIso] = useState<string>("");
  const [pin, setPin] = useState<string>("");
  const [pinError, setPinError] = useState<string>("");
  const [simulatePending, setSimulatePending] = useState<boolean>(false);
  const [simulateFailed, setSimulateFailed] = useState<boolean>(false);
  const [resultDonation, setResultDonation] =
    useState<DonasiHistoryRecord | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const loadBootstrap = useCallback(async (uid: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(
        `/api/donasi-pohon?userId=${encodeURIComponent(uid)}`
      );
      const json = await res.json();
      if (json.success && json.data) {
        setUserProfile(json.data.user);
        setPrograms(json.data.programs || []);
        setSources(json.data.sources || []);
        setHistory(json.data.history || []);
        setSummary(
          json.data.summary || {
            totalAccumulated: 0,
            successCount: 0,
            distributedCount: 0,
          }
        );
      }
    } catch (err) {
      console.error("Gagal memuat layanan Donasi Pohon:", err);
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

  const numericAmount = Number(amountStr || 0);
  const amountValid = Number.isSafeInteger(numericAmount) && numericAmount > 0;

  const selectedSource = useMemo(
    () => sources.find((src) => src.id === selectedSourceId) || null,
    [sources, selectedSourceId]
  );

  const fundingValid =
    Boolean(selectedSource) &&
    amountValid &&
    (selectedSource?.balance ?? 0) >= numericAmount;

  if (!isOpen) return null;

  const resetDonationFlow = () => {
    setSelectedProgram(null);
    setAmountStr("");
    setSelectedSourceId("");
    setPin("");
    setPinError("");
    setSimulatePending(false);
    setSimulateFailed(false);
    setResultDonation(null);
  };

  const handleClose = () => {
    resetDonationFlow();
    setStep("home");
    if (onClose) onClose();
    else router.push("/dashboard");
  };

  const handleBack = () => {
    setPin("");
    setPinError("");
    switch (step) {
      case "programs":
      case "history":
        setStep("home");
        break;
      case "amount":
        setStep("programs");
        break;
      case "funding":
        setStep("amount");
        break;
      case "review":
        setStep("funding");
        break;
      case "pin":
        setStep("review");
        break;
      default:
        break;
    }
  };

  const handleAmountChange = (cleanNumericStr: string) => {
    setAmountStr(cleanNumericStr);
    const nextNumeric = Number(cleanNumericStr || 0);
    if (selectedSourceId) {
      const curr = sources.find((s) => s.id === selectedSourceId);
      if (curr && curr.balance < nextNumeric) {
        setSelectedSourceId("");
      }
    }
  };

  const handleSubmitPin = async () => {
    if (pin.length !== 6 || !selectedProgram || !amountValid || !fundingValid || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setPinError("");

    try {
      const res = await fetch("/api/donasi-pohon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "execute",
          userId: userProfile.id || userId,
          programId: selectedProgram.id,
          amount: numericAmount,
          sourceId: selectedSourceId,
          pin,
          simulatePending,
          simulateFailed,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal memproses transaksi donasi.");
      }

      const data = json.data;
      setResultDonation(data.donation);
      setSources(data.updatedSources || []);
      setHistory(data.history || []);
      if (data.summary) setSummary(data.summary);
      setPin("");

      if (data.paymentStatus === "SUCCESS") {
        setStep("success");
        onSuccess?.();
      } else if (data.paymentStatus === "PENDING") {
        setStep("pending");
      } else {
        setStep("failed");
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

  const handleRefreshPending = async () => {
    if (!resultDonation || resultDonation.paymentStatus !== "PENDING" || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/donasi-pohon", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "check-pending",
          userId: userProfile.id || userId,
          referenceCode: resultDonation.referenceCode,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal memperbarui status transaksi.");
      }

      const data = json.data;
      setResultDonation(data.donation);
      setSources(data.updatedSources || []);
      setHistory(data.history || []);
      if (data.summary) setSummary(data.summary);

      if (data.paymentStatus === "SUCCESS") {
        setStep("success");
        onSuccess?.();
        showToast("Status transaksi berhasil diperbarui menjadi Berhasil.");
      } else if (data.paymentStatus === "FAILED") {
        setStep("failed");
        showToast("Transaksi donasi belum berhasil.");
      }
    } catch (err) {
      showToast(
        err instanceof Error
          ? err.message
          : "Gagal memperbarui status donasi."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetryFailed = () => {
    setPin("");
    setPinError("");
    setResultDonation(null);
    setSimulatePending(false);
    setSimulateFailed(false);
    setStep("pin");
  };

  const handleDownloadCertificate = async () => {
    if (isExportingCert) return;
    setIsExportingCert(true);
    const ok = await downloadDonasiCertificatePng({
      recipientName: userProfile.fullName,
      history,
    });
    setIsExportingCert(false);
    if (!ok) {
      showToast("Gagal mengekspor sertifikat donasi. Coba beberapa saat lagi.");
    }
  };

  const showBack = !["home", "success", "pending", "failed"].includes(step);
  const hasFooter = [
    "amount",
    "funding",
    "review",
    "pin",
    "success",
    "pending",
    "failed",
  ].includes(step);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#022f3a]/55 backdrop-blur-xs p-0 sm:p-4 overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label="Donasi Pohon U-LET"
    >
      <section className="relative flex flex-col w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-[980px] bg-white sm:rounded-[28px] shadow-[0_24px_64px_rgba(2,47,58,0.22)] border border-[#dce8de] overflow-hidden">
        {/* Stay-at-top Header */}
        <header className="shrink-0 flex items-center justify-between px-4 sm:px-6 h-[64px] border-b border-[#e8f0e9] bg-white">
          <div className="w-[100px] flex items-center">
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

          <span className="font-heading text-[16px] sm:text-[17px] font-extrabold text-[#022f3a] tracking-tight">
            Donasi Pohon
          </span>

          <div className="w-[100px] flex justify-end">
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
              <UletLoader size="lg" label="Memuat layanan Donasi Pohon..." />
            </div>
          ) : (
            <>
              {step === "home" && (
                <Step1DonasiHome
                  onStartDonation={() => {
                    resetDonationFlow();
                    setStep("programs");
                  }}
                  onOpenHistory={() => setStep("history")}
                />
              )}

              {step === "programs" && (
                <Step2ADonasiPrograms
                  programs={programs}
                  onSelectProgram={(program) => {
                    setSelectedProgram(program);
                    setStep("amount");
                  }}
                />
              )}

              {step === "history" && (
                <Step2BDonasiHistory history={history} summary={summary} />
              )}

              {step === "amount" && selectedProgram && (
                <Step3DonasiAmount
                  program={selectedProgram}
                  amountStr={amountStr}
                  onAmountChange={handleAmountChange}
                />
              )}

              {step === "funding" && (
                <Step4DonasiFunding
                  amount={numericAmount}
                  sources={sources}
                  selectedSourceId={selectedSourceId}
                  onSelectSource={setSelectedSourceId}
                />
              )}

              {step === "review" && selectedProgram && (
                <Step5DonasiReview
                  program={selectedProgram}
                  amount={numericAmount}
                  selectedSource={selectedSource}
                  reviewTimestampIso={reviewTimestampIso}
                />
              )}

              {step === "pin" && (
                <Step6DonasiPin
                  amount={numericAmount}
                  pin={pin}
                  pinError={pinError}
                  isDemo={userProfile.isDemo}
                  simulatePending={simulatePending}
                  simulateFailed={simulateFailed}
                  isSubmitting={isSubmitting}
                  onPinChange={(nextPin) => {
                    setPin(nextPin);
                    if (pinError) setPinError("");
                  }}
                  onTogglePending={(checked) => {
                    setSimulatePending(checked);
                    if (checked) setSimulateFailed(false);
                  }}
                  onToggleFailed={(checked) => {
                    setSimulateFailed(checked);
                    if (checked) setSimulatePending(false);
                  }}
                  onSubmitPin={() => void handleSubmitPin()}
                />
              )}

              {(step === "success" || step === "pending" || step === "failed") &&
                resultDonation && (
                  <Step7DonasiResult
                    donation={resultDonation}
                    receiptRef={receiptRef}
                  />
                )}
            </>
          )}
        </div>

        {/* Floating Bottom-Right Certificate CTA on Riwayat Donasi */}
        {step === "history" && !isLoading && (
          <button
            type="button"
            disabled={isExportingCert}
            onClick={handleDownloadCertificate}
            title="Download sertifikat"
            aria-label="Download sertifikat"
            className="absolute bottom-5 right-5 z-20 inline-flex items-center gap-2 rounded-full bg-[#7ed957] hover:bg-[#6fcb47] active:scale-95 text-[#022f3a] font-bold text-[13.5px] px-4 py-3 shadow-[0_12px_28px_rgba(2,47,58,0.18)] border border-[#6cc846] transition-all cursor-pointer disabled:opacity-70"
          >
            {isExportingCert ? (
              <UletLoader variant="inline" size="sm" tone="on-primary" />
            ) : (
              <Download className="w-4 h-4" />
            )}
            <span>Download sertifikat</span>
          </button>
        )}

        {/* Sticky Footer Actions */}
        {hasFooter && !isLoading && (
          <footer className="shrink-0 border-t border-[#e8f0e9] bg-white px-4 sm:px-6 py-3.5">
            {step === "amount" && (
              <div className="max-w-[900px] mx-auto">
                <button
                  type="button"
                  disabled={!amountValid}
                  onClick={() => setStep("funding")}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] disabled:bg-[#dfe9e0] disabled:text-[#869c90] disabled:cursor-not-allowed text-[#022f3a] font-bold text-[15px] py-3.5 px-5 transition-all cursor-pointer"
                >
                  <span>Lanjutkan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === "funding" && (
              <div className="max-w-[580px] mx-auto">
                <button
                  type="button"
                  disabled={!fundingValid}
                  onClick={() => {
                    setReviewTimestampIso(new Date().toISOString());
                    setStep("review");
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] disabled:bg-[#dfe9e0] disabled:text-[#869c90] disabled:cursor-not-allowed text-[#022f3a] font-bold text-[15px] py-3.5 px-5 transition-all cursor-pointer"
                >
                  <span>Lanjutkan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === "review" && (
              <div className="max-w-[580px] mx-auto">
                <button
                  type="button"
                  onClick={() => {
                    setPin("");
                    setPinError("");
                    setStep("pin");
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] text-[#022f3a] font-bold text-[15px] py-3.5 px-5 transition-all cursor-pointer"
                >
                  <span>Konfirmasi Donasi</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === "pin" && (
              <div className="max-w-[440px] mx-auto">
                <button
                  type="button"
                  disabled={pin.length !== 6 || isSubmitting}
                  onClick={handleSubmitPin}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] disabled:bg-[#dfe9e0] disabled:text-[#869c90] disabled:cursor-not-allowed text-[#022f3a] font-bold text-[15px] py-3.5 px-5 transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <UletLoader
                      variant="inline"
                      size="sm"
                      tone="on-primary"
                      label="Memproses..."
                    />
                  ) : (
                    <span>Konfirmasi</span>
                  )}
                </button>
              </div>
            )}

            {step === "success" && resultDonation && (
              <div className="max-w-[540px] mx-auto flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    resetDonationFlow();
                    setStep("home");
                  }}
                  className="flex-1 rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] text-[#022f3a] font-bold text-[15px] py-3.5 px-5 transition-all cursor-pointer"
                >
                  Selesai
                </button>
                <button
                  type="button"
                  aria-label="Unduh bukti donasi"
                  title="Unduh bukti donasi"
                  onClick={() =>
                    void triggerDonasiReceiptDownload(
                      receiptRef.current,
                      resultDonation
                    )
                  }
                  className="h-[50px] w-[50px] shrink-0 inline-flex items-center justify-center rounded-[14px] border border-[#cde0cf] bg-[#f4faf3] hover:bg-[#e5f5e2] text-[#022f3a] transition-all cursor-pointer"
                >
                  <Download className="w-5 h-5" />
                </button>
              </div>
            )}

            {step === "pending" && (
              <div className="max-w-[540px] mx-auto">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleRefreshPending}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] disabled:opacity-60 text-[#022f3a] font-bold text-[15px] py-3.5 px-5 transition-all cursor-pointer"
                >
                  {isSubmitting ? (
                    <UletLoader
                      variant="inline"
                      size="sm"
                      tone="on-primary"
                      label="Memeriksa status..."
                    />
                  ) : (
                    <span>Perbarui Status</span>
                  )}
                </button>
              </div>
            )}

            {step === "failed" && (
              <div className="max-w-[540px] mx-auto">
                <button
                  type="button"
                  onClick={handleRetryFailed}
                  className="w-full rounded-[14px] bg-[#7ed957] hover:bg-[#6fcb47] text-[#022f3a] font-bold text-[15px] py-3.5 px-5 transition-all cursor-pointer"
                >
                  Coba Lagi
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
