"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Download, X } from "lucide-react";
import { UletLoader } from "@/components/brand";
import { readClientSession } from "@/lib/client-session";
import {
  PlnBootstrapUser,
  PlnFundingSource,
  PlnInquiryResult,
  PlnNontaglisExample,
  PlnServiceType,
  PlnStep,
  PlnTokenProductItem,
  PlnTransactionReceipt,
} from "../types";
import { Step1PlnService } from "./Step1PlnService";
import { Step2PlnIdentifier } from "./Step2PlnIdentifier";
import { Step3PlnToken } from "./Step3PlnToken";
import { Step3BPostpaidBill, Step3CNontaglisBill } from "./Step3PlnBills";
import { Step4PlnFunding } from "./Step4PlnFunding";
import { Step5PlnReview } from "./Step5PlnReview";
import { Step6PlnPin } from "./Step6PlnPin";
import { Step7PlnResult, triggerPlnReceiptDownload } from "./Step7PlnResult";

interface PlnContainerProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

export const PlnContainer: React.FC<PlnContainerProps> = ({
  isOpen = true,
  onClose,
  onSuccess,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const receiptRef = useRef<HTMLDivElement>(null);

  const [userId, setUserId] = useState<string>("user-demo-id");
  const [currentUser, setCurrentUser] = useState<PlnBootstrapUser>({
    id: "",
    name: "",
    phone: "",
    isDemo: false,
  });

  const [tokenProducts, setTokenProducts] = useState<PlnTokenProductItem[]>([]);
  const [nontaglisExamples, setNontaglisExamples] = useState<
    PlnNontaglisExample[]
  >([]);
  const [sources, setSources] = useState<PlnFundingSource[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [step, setStep] = useState<PlnStep>("service");
  const [serviceType, setServiceType] = useState<PlnServiceType | "">("");
  const [identifier, setIdentifier] = useState<string>("");
  const [inquiryResult, setInquiryResult] = useState<PlnInquiryResult | null>(
    null
  );
  const [inquiryError, setInquiryError] = useState<string | null>(null);
  const [isCheckingInquiry, setIsCheckingInquiry] = useState<boolean>(false);

  const [selectedTokenProductId, setSelectedTokenProductId] =
    useState<string>("");
  const [selectedSourceId, setSelectedSourceId] = useState<string>("");

  const [reviewTimestamp, setReviewTimestamp] = useState<Date>(
    () => new Date(0)
  );
  const [pin, setPin] = useState<string>("");
  const [pinError, setPinError] = useState<string | null>(null);
  const [simulatePending, setSimulatePending] = useState<boolean>(false);
  const [simulateFailed, setSimulateFailed] = useState<boolean>(false);
  const [simulateDebitedFailure, setSimulateDebitedFailure] =
    useState<boolean>(false);

  const [receipt, setReceipt] = useState<PlnTransactionReceipt | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2600);
  }, []);

  const loadBootstrap = useCallback(async (uid: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/pln?userId=${encodeURIComponent(uid)}`);
      const json = await res.json();
      if (json.success && json.data) {
        setCurrentUser(json.data.user);
        setTokenProducts(json.data.tokenProducts || []);
        setNontaglisExamples(json.data.nontaglisExamples || []);
        setSources(json.data.sources || []);
      }
    } catch (err) {
      console.error("Gagal memuat layanan Top Up PLN:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resetAllState = useCallback(() => {
    setStep("service");
    setServiceType("");
    setIdentifier("");
    setInquiryResult(null);
    setInquiryError(null);
    setSelectedTokenProductId("");
    setSelectedSourceId("");
    setPin("");
    setPinError(null);
    setSimulatePending(false);
    setSimulateFailed(false);
    setSimulateDebitedFailure(false);
    setReceipt(null);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      const session = readClientSession();
      const uid = session?.userId || "user-demo-id";
      setUserId(uid);
      resetAllState();
      void loadBootstrap(uid);
    }, 0);
    return () => clearTimeout(timer);
  }, [isOpen, loadBootstrap, resetAllState]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 0;
    }
  }, [step]);

  // Lakukan inquiry PLN otomatis ketika panjang nomor identifikasi memenuhi aturan layanan
  useEffect(() => {
    if (
      !isOpen ||
      !serviceType ||
      (step !== "customer" && step !== "registration")
    ) {
      return;
    }

    const trimmed = identifier.trim();
    if (!trimmed) {
      const t = setTimeout(() => {
        setInquiryResult(null);
        setInquiryError(null);
        setIsCheckingInquiry(false);
      }, 0);
      return () => clearTimeout(t);
    }

    const readyForServerCheck =
      (serviceType === "TOKEN" && /^\d{11,12}$/.test(trimmed)) ||
      (serviceType === "POSTPAID" && /^\d{12}$/.test(trimmed)) ||
      (serviceType === "NON_TAGLIS" && trimmed.length >= 6);

    if (!readyForServerCheck) {
      const partialErr =
        serviceType === "POSTPAID" && trimmed.length === 11
          ? "IDPEL harus terdiri dari 12 digit."
          : null;
      const t = setTimeout(() => {
        setInquiryResult(null);
        setInquiryError(partialErr);
        setIsCheckingInquiry(false);
      }, 0);
      return () => clearTimeout(t);
    }

    let cancelled = false;
    const debounce = setTimeout(async () => {
      setIsCheckingInquiry(true);
      setInquiryError(null);
      try {
        const res = await fetch("/api/pln", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "inquiry",
            userId,
            serviceType,
            identifier: trimmed,
          }),
        });
        const json = await res.json();
        if (cancelled) return;
        if (!res.ok || !json.success) {
          setInquiryResult(null);
          setInquiryError(
            json.error ||
              (serviceType === "NON_TAGLIS"
                ? "Nomor registrasi tidak dikenali. Periksa kembali nomor yang dimasukkan."
                : "Nomor pelanggan tidak dikenali. Periksa kembali nomor yang dimasukkan.")
          );
        } else {
          setInquiryResult(json.inquiry);
          setInquiryError(null);
        }
      } catch {
        if (!cancelled) {
          setInquiryResult(null);
          setInquiryError("Gagal menghubungi layanan pengecekan PLN.");
        }
      } finally {
        if (!cancelled) setIsCheckingInquiry(false);
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(debounce);
    };
  }, [isOpen, serviceType, step, identifier, userId]);

  const selectedTokenProduct = useMemo(
    () => tokenProducts.find((p) => p.id === selectedTokenProductId) || null,
    [tokenProducts, selectedTokenProductId]
  );

  const selectedSource = useMemo(
    () => sources.find((s) => s.id === selectedSourceId) || null,
    [sources, selectedSourceId]
  );

  const adminFee = useMemo(() => {
    if (serviceType === "TOKEN" && selectedTokenProduct) {
      return selectedTokenProduct.biayaAdmin;
    }
    if (serviceType === "POSTPAID" && inquiryResult?.postpaidBill) {
      return inquiryResult.postpaidBill.adminFee;
    }
    if (serviceType === "NON_TAGLIS" && inquiryResult?.nontaglis) {
      return inquiryResult.nontaglis.adminFee;
    }
    return 2500;
  }, [serviceType, selectedTokenProduct, inquiryResult]);

  const totalDue = useMemo(() => {
    if (serviceType === "TOKEN" && selectedTokenProduct) {
      return selectedTokenProduct.totalBayar;
    }
    if (serviceType === "POSTPAID" && inquiryResult?.postpaidBill) {
      return (
        Math.round(
          (inquiryResult.postpaidBill.totalBill +
            inquiryResult.postpaidBill.adminFee) *
            100
        ) / 100
      );
    }
    if (serviceType === "NON_TAGLIS" && inquiryResult?.nontaglis) {
      return (
        inquiryResult.nontaglis.serviceAmount + inquiryResult.nontaglis.adminFee
      );
    }
    return 0;
  }, [serviceType, selectedTokenProduct, inquiryResult]);

  const handleSelectService = (svc: PlnServiceType) => {
    // Pemilihan layanan baru mengosongkan data transaksi cabang sebelumnya (WF 18)
    setServiceType(svc);
    setIdentifier("");
    setInquiryResult(null);
    setInquiryError(null);
    setSelectedTokenProductId("");
    setSelectedSourceId("");
    setPin("");
    setPinError(null);
    setReceipt(null);
    setStep(svc === "NON_TAGLIS" ? "registration" : "customer");
  };

  const handleGoBack = () => {
    if (step === "customer" || step === "registration") {
      setStep("service");
    } else if (step === "token") {
      setStep("customer");
    } else if (step === "postpaidBill") {
      setStep("customer");
    } else if (step === "nontaglisBill") {
      setStep("registration");
    } else if (step === "funding") {
      if (serviceType === "TOKEN") setStep("token");
      else if (serviceType === "POSTPAID") setStep("postpaidBill");
      else setStep("nontaglisBill");
    } else if (step === "review") {
      setStep("funding");
    } else if (step === "pin") {
      setPin("");
      setPinError(null);
      setStep("review");
    }
  };

  const handleContinueFromIdentifier = () => {
    if (!inquiryResult) return;
    if (serviceType === "TOKEN") {
      setStep("token");
    } else if (serviceType === "POSTPAID") {
      setStep("postpaidBill");
    } else {
      setStep("nontaglisBill");
    }
  };

  const handleContinueFromFunding = () => {
    if (!selectedSource || totalDue <= 0 || selectedSource.balance < totalDue) {
      return;
    }
    setReviewTimestamp(new Date());
    setStep("review");
  };

  const handleConfirmPin = useCallback(async () => {
    if (!serviceType || !inquiryResult || !selectedSource || pin.length !== 6) {
      return;
    }
    setIsSubmitting(true);
    setPinError(null);

    try {
      const res = await fetch("/api/pln", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "purchase",
          userId,
          serviceType,
          inquiryId: inquiryResult.inquiryId,
          tokenProductId:
            serviceType === "TOKEN" ? selectedTokenProductId : undefined,
          sourceId: selectedSource.id,
          pin,
          simulatePending,
          simulateFailed,
          simulateDebitedFailure,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        const msg = json.error || "PIN tidak sesuai. Silakan coba kembali.";
        if (msg.toLowerCase().includes("pin")) {
          setPinError(msg);
          setPin("");
        } else {
          showToast(msg);
        }
        return;
      }

      setReceipt(json.receipt);
      setStep("result");
      if (json.receipt?.status === "SUCCESS") {
        onSuccess?.();
      }
      await loadBootstrap(userId);
    } catch (err) {
      console.error("Gagal memproses transaksi PLN:", err);
      showToast("Terjadi kesalahan saat memproses pembayaran PLN.");
    } finally {
      setIsSubmitting(false);
    }
  }, [
    serviceType,
    inquiryResult,
    selectedSource,
    pin,
    userId,
    selectedTokenProductId,
    simulatePending,
    simulateFailed,
    simulateDebitedFailure,
    showToast,
    onSuccess,
    loadBootstrap,
  ]);

  const handleRefreshPendingStatus = async () => {
    if (!receipt || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/pln", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "refresh_status",
          userId,
          transactionId: receipt.id,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error || "Gagal memperbarui status transaksi.");
        return;
      }
      setReceipt(json.receipt);
      if (json.receipt?.status === "SUCCESS") {
        onSuccess?.();
        await loadBootstrap(userId);
      }
    } catch {
      showToast("Gagal memperbarui status transaksi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetryFailed = () => {
    // Sesuai WF 18 Step 7C: kembali ke Konfirmasi PIN (data layanan, pelanggan,
    // detail tagihan/token, dan sumber dana tetap dipertahankan; reset PIN & simulasi).
    setPin("");
    setPinError(null);
    setSimulatePending(false);
    setSimulateFailed(false);
    setSimulateDebitedFailure(false);
    setReceipt(null);
    setStep("pin");
  };

  const handleCopyToken = async (rawDigits: string) => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(rawDigits);
        showToast("Nomor Stroom Token disalin.");
      }
    } catch {
      showToast("Tidak dapat menyalin otomatis. Salin secara manual.");
    }
  };

  if (!isOpen) return null;

  const showBack = step !== "service" && step !== "result";
  const showFooter = step !== "service";

  const isFundingValid = Boolean(
    selectedSource && totalDue > 0 && selectedSource.balance >= totalDue
  );

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pembayaran PLN U-LET"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#022f3a]/55 backdrop-blur-sm md:p-4"
    >
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[60] max-w-[calc(100vw-28px)] px-4 py-2.5 rounded-xl bg-[#063c43] text-white text-xs font-medium shadow-xl text-center"
        >
          {toastMsg}
        </div>
      )}

      {/* Modal 3 zona: Sticky Header, Scrollable Content, Sticky Footer (WF 18) */}
      <div className="w-full md:w-[min(780px,100%)] max-h-[100dvh] md:max-h-[94vh] md:rounded-[22px] bg-[#f8fbf8] border border-[#dce8df] shadow-[0_24px_60px_rgba(2,47,58,0.28)] flex flex-col overflow-hidden">
        {/* Sticky Header */}
        <header className="h-[62px] md:h-[68px] px-4 md:px-6 bg-white border-b border-[#e5ede7] grid grid-cols-[auto_1fr_auto] items-center shrink-0">
          {showBack ? (
            <button
              type="button"
              onClick={handleGoBack}
              className="h-9.5 min-w-[88px] md:min-w-[104px] px-3 rounded-xl border border-[#dce8df] bg-[#f7fbf7] text-[#143f44] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition hover:bg-[#eaf5e5] hover:border-[#b8d9ad] active:scale-[0.97]"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali</span>
            </button>
          ) : (
            <div className="w-[88px] md:w-[104px]" aria-hidden="true" />
          )}

          <span className="justify-self-center font-heading font-bold text-sm tracking-[0.06em] text-[#009339] uppercase">
            Top Up PLN
          </span>

          <div className="w-[88px] md:w-[104px] flex justify-end">
            <button
              type="button"
              aria-label="Tutup"
              onClick={() => {
                resetAllState();
                onClose?.();
              }}
              className="w-9.5 h-9.5 md:w-10 md:h-10 rounded-xl border border-[#e3ece5] bg-[#f7faf7] text-[#3f5e55] grid place-items-center transition hover:bg-[#eaf6e4] hover:border-[#cde5c5] active:scale-95"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div
          ref={scrollRef}
          className="flex-1 min-h-0 overflow-y-auto px-4 py-5 md:px-7 md:py-6"
        >
          {isLoading ? (
            <div className="min-h-[240px] flex items-center justify-center">
              <UletLoader size="lg" label="Memuat layanan Listrik PLN..." />
            </div>
          ) : (
            <>
              {step === "service" && (
                <Step1PlnService
                  selectedService={serviceType}
                  onSelectService={handleSelectService}
                />
              )}

              {(step === "customer" || step === "registration") &&
                serviceType && (
                  <Step2PlnIdentifier
                    serviceType={serviceType}
                    identifier={identifier}
                    errorMessage={inquiryError}
                    isChecking={isCheckingInquiry}
                    isMatched={Boolean(inquiryResult)}
                    nontaglisExamples={nontaglisExamples}
                    onIdentifierChange={setIdentifier}
                  />
                )}

              {step === "token" && inquiryResult && (
                <Step3PlnToken
                  customer={inquiryResult.customer}
                  products={tokenProducts}
                  selectedProductId={selectedTokenProductId}
                  onSelectProduct={setSelectedTokenProductId}
                />
              )}

              {step === "postpaidBill" &&
                inquiryResult &&
                inquiryResult.postpaidBill && (
                  <Step3BPostpaidBill
                    customer={inquiryResult.customer}
                    bill={inquiryResult.postpaidBill}
                  />
                )}

              {step === "nontaglisBill" &&
                inquiryResult &&
                inquiryResult.nontaglis && (
                  <Step3CNontaglisBill
                    customer={inquiryResult.customer}
                    nontaglis={inquiryResult.nontaglis}
                  />
                )}

              {step === "funding" && (
                <Step4PlnFunding
                  totalDue={totalDue}
                  sources={sources}
                  selectedSourceId={selectedSourceId}
                  onSelectSource={setSelectedSourceId}
                />
              )}

              {step === "review" && inquiryResult && selectedSource && (
                <Step5PlnReview
                  inquiry={inquiryResult}
                  tokenProduct={selectedTokenProduct}
                  source={selectedSource}
                  totalDue={totalDue}
                  adminFee={adminFee}
                  timestamp={reviewTimestamp}
                />
              )}

              {step === "pin" && (
                <Step6PlnPin
                  totalDue={totalDue}
                  pin={pin}
                  pinError={pinError}
                  simulatePending={simulatePending}
                  simulateFailed={simulateFailed}
                  simulateDebitedFailure={simulateDebitedFailure}
                  isDemoUser={currentUser.isDemo}
                  isSubmitting={isSubmitting}
                  onChangePin={(next) => {
                    setPinError(null);
                    setPin(next);
                  }}
                  onTogglePending={(checked) => {
                    setSimulatePending(checked);
                    if (checked) {
                      setSimulateFailed(false);
                      setSimulateDebitedFailure(false);
                    }
                  }}
                  onToggleFailed={(checked) => {
                    setSimulateFailed(checked);
                    if (checked) {
                      setSimulatePending(false);
                    } else {
                      setSimulateDebitedFailure(false);
                    }
                  }}
                  onToggleDebitedFailure={setSimulateDebitedFailure}
                  onSubmitPin={() => void handleConfirmPin()}
                />
              )}

              {step === "result" && receipt && (
                <Step7PlnResult
                  receipt={receipt}
                  receiptRef={receiptRef}
                  onCopyToken={(digits) => void handleCopyToken(digits)}
                />
              )}
            </>
          )}
        </div>

        {/* Sticky Footer */}
        {showFooter && !isLoading && (
          <footer className="px-4 py-3.5 md:px-6 bg-white border-t border-[#e5ede7] shrink-0">
            {(step === "customer" || step === "registration") && (
              <button
                type="button"
                disabled={!inquiryResult || isCheckingInquiry}
                onClick={handleContinueFromIdentifier}
                className="w-full h-12 rounded-xl border border-[#6bc648] bg-[#7ed957] text-[#163d28] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition hover:bg-[#8ce36b] disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <span>Lanjutkan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === "token" && (
              <button
                type="button"
                disabled={!selectedTokenProduct}
                onClick={() => setStep("funding")}
                className="w-full h-12 rounded-xl border border-[#6bc648] bg-[#7ed957] text-[#163d28] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition hover:bg-[#8ce36b] disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <span>Lanjutkan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {(step === "postpaidBill" || step === "nontaglisBill") && (
              <button
                type="button"
                disabled={!inquiryResult}
                onClick={() => setStep("funding")}
                className="w-full h-12 rounded-xl border border-[#6bc648] bg-[#7ed957] text-[#163d28] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition hover:bg-[#8ce36b] disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <span>Lanjutkan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === "funding" && (
              <button
                type="button"
                disabled={!isFundingValid}
                onClick={handleContinueFromFunding}
                className="w-full h-12 rounded-xl border border-[#6bc648] bg-[#7ed957] text-[#163d28] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition hover:bg-[#8ce36b] disabled:opacity-45 disabled:cursor-not-allowed"
              >
                <span>Lanjutkan</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === "review" && (
              <button
                type="button"
                onClick={() => setStep("pin")}
                className="w-full h-12 rounded-xl border border-[#6bc648] bg-[#7ed957] text-[#163d28] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition hover:bg-[#8ce36b]"
              >
                <span>Konfirmasi Pembayaran</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}

            {step === "pin" && (
              <button
                type="button"
                disabled={pin.length !== 6 || isSubmitting}
                onClick={() => void handleConfirmPin()}
                className="w-full h-12 rounded-xl border border-[#6bc648] bg-[#7ed957] text-[#163d28] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition hover:bg-[#8ce36b] disabled:opacity-45 disabled:cursor-not-allowed"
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
            )}

            {step === "result" && receipt && receipt.status === "SUCCESS" && (
              <div className="grid grid-cols-[minmax(0,1fr)_48px] gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    resetAllState();
                    onClose?.();
                  }}
                  className="h-12 rounded-xl border border-[#6bc648] bg-[#7ed957] text-[#163d28] text-xs font-extrabold hover:bg-[#8ce36b] transition"
                >
                  Selesai
                </button>
                <button
                  type="button"
                  aria-label="Unduh bukti transaksi"
                  onClick={() =>
                    void triggerPlnReceiptDownload(receiptRef.current, receipt)
                  }
                  className="w-12 h-12 rounded-xl border border-[#d7e4dc] bg-white text-[#158e49] grid place-items-center hover:bg-[#e5f5df] transition"
                >
                  <Download className="w-4.5 h-4.5" />
                </button>
              </div>
            )}

            {step === "result" && receipt && receipt.status === "PENDING" && (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleRefreshPendingStatus()}
                className="w-full h-12 rounded-xl border border-[#6bc648] bg-[#7ed957] text-[#163d28] text-xs font-extrabold hover:bg-[#8ce36b] transition disabled:opacity-50"
              >
                {isSubmitting ? (
                  <UletLoader
                    variant="inline"
                    size="sm"
                    tone="on-primary"
                    label="Memeriksa Status..."
                  />
                ) : (
                  <span>Perbarui Status</span>
                )}
              </button>
            )}

            {step === "result" && receipt && receipt.status === "FAILED" && (
              <button
                type="button"
                onClick={handleRetryFailed}
                className="w-full h-12 rounded-xl border border-[#6bc648] bg-[#7ed957] text-[#163d28] text-xs font-extrabold hover:bg-[#8ce36b] transition"
              >
                Coba Lagi
              </button>
            )}
          </footer>
        )}
      </div>
    </div>
  );
};
