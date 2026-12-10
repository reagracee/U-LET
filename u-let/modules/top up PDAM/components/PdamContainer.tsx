"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Download, X } from "lucide-react";
import { UletLoader } from "@/components/brand";
import { readClientSession } from "@/lib/client-session";
import {
  PdamBootstrapUser,
  PdamFundingSource,
  PdamInquiryResult,
  PdamProvinceOption,
  PdamStep,
  PdamTransactionReceipt,
} from "../types";
import { Step1PdamProvider } from "./Step1PdamProvider";
import { Step2PdamCustomer } from "./Step2PdamCustomer";
import { Step3PdamBill } from "./Step3PdamBill";
import { Step4PdamFunding } from "./Step4PdamFunding";
import { Step5PdamReview } from "./Step5PdamReview";
import { Step6PdamPin } from "./Step6PdamPin";
import {
  Step7PdamResult,
  triggerPdamReceiptDownload,
} from "./Step7PdamResult";

interface PdamContainerProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

export const PdamContainer: React.FC<PdamContainerProps> = ({
  isOpen = true,
  onClose,
  onSuccess,
}) => {
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);
  const receiptRef = useRef<HTMLDivElement>(null);

  const [userId, setUserId] = useState<string>("user-demo-id");
  const [currentUser, setCurrentUser] = useState<PdamBootstrapUser>({
    id: "",
    name: "",
    phone: "",
    phoneFormatted: "+62 812 9199 8087",
    expectedCustomerId: "",
    isDemo: false,
  });

  const [provinces, setProvinces] = useState<PdamProvinceOption[]>([]);
  const [sources, setSources] = useState<PdamFundingSource[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCheckingBill, setIsCheckingBill] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [step, setStep] = useState<PdamStep>("provider");
  const [provinceSearch, setProvinceSearch] = useState<string>("");
  const [selectedProvince, setSelectedProvince] =
    useState<PdamProvinceOption | null>(null);
  const [customerId, setCustomerId] = useState<string>("");
  const [lookupError, setLookupError] = useState<string>("");
  const [inquiryResult, setInquiryResult] = useState<PdamInquiryResult | null>(
    null
  );

  const [selectedSourceId, setSelectedSourceId] = useState<string>("");
  const [reviewTimestampIso, setReviewTimestampIso] = useState<string>("");
  const [pin, setPin] = useState<string>("");
  const [pinError, setPinError] = useState<string>("");
  const [simulatePending, setSimulatePending] = useState<boolean>(false);
  const [simulateFailed, setSimulateFailed] = useState<boolean>(false);
  const [receipt, setReceipt] = useState<PdamTransactionReceipt | null>(null);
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
      const res = await fetch(`/api/pdam?userId=${encodeURIComponent(uid)}`);
      const json = await res.json();
      if (json.success && json.data) {
        setCurrentUser(json.data.user);
        setProvinces(json.data.provinces || []);
        setSources(json.data.sources || []);
      }
    } catch (err) {
      console.error("Gagal memuat layanan PDAM:", err);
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

  const selectedSource = useMemo(
    () => sources.find((s) => s.id === selectedSourceId) || null,
    [sources, selectedSourceId]
  );

  if (!isOpen) return null;

  const resetAllFlow = () => {
    setStep("provider");
    setProvinceSearch("");
    setSelectedProvince(null);
    setCustomerId("");
    setLookupError("");
    setInquiryResult(null);
    setSelectedSourceId("");
    setPin("");
    setPinError("");
    setSimulatePending(false);
    setSimulateFailed(false);
    setReceipt(null);
  };

  const handleClose = () => {
    if (onClose) onClose();
    else router.push("/dashboard");
  };

  const handleSelectProvince = (prov: PdamProvinceOption) => {
    setSelectedProvince(prov);
    setProvinceSearch(prov.provinceName);
    setCustomerId("");
    setLookupError("");
    setInquiryResult(null);
    setSelectedSourceId("");
    setStep("customer");
  };

  const handleCheckBill = async () => {
    if (!selectedProvince || customerId.length !== 10 || isCheckingBill) return;
    setIsCheckingBill(true);
    setLookupError("");

    try {
      const res = await fetch("/api/pdam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "inquiry",
          userId: currentUser.id || userId,
          pdamCompanyId: selectedProvince.id,
          customerId,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(
          json.error ||
            "Data pelanggan tidak ditemukan. Periksa kembali ID Pelanggan."
        );
      }

      setInquiryResult(json.data as PdamInquiryResult);
      setStep("bill");
    } catch (err: unknown) {
      setLookupError(
        err instanceof Error
          ? err.message
          : "Gagal memeriksa tagihan PDAM. Coba lagi."
      );
    } finally {
      setIsCheckingBill(false);
    }
  };

  const handleConfirmPinPayment = async () => {
    if (!inquiryResult || !selectedSource || pin.length !== 6 || isSubmitting) {
      return;
    }
    setIsSubmitting(true);
    setPinError("");

    try {
      const res = await fetch("/api/pdam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "execute",
          userId: currentUser.id || userId,
          inquiryId: inquiryResult.inquiryId,
          sourceId: selectedSource.id,
          pin,
          simulatePending,
          simulateFailed,
          simulateDebitedFailure: simulateFailed,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "PIN tidak sesuai. Silakan coba kembali.");
      }

      const resultReceipt = json.data as PdamTransactionReceipt;
      setReceipt(resultReceipt);
      setPin("");
      setStep("result");

      if (resultReceipt.status === "SUCCESS") {
        await loadBootstrap(userId);
        if (onSuccess) onSuccess();
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "PIN tidak sesuai. Silakan coba kembali.";
      setPinError(msg);
      setPin("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRefreshPending = async () => {
    if (!receipt || receipt.status !== "PENDING" || isSubmitting) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/pdam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "check-pending",
          userId: currentUser.id || userId,
          transactionId: receipt.id,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal memperbarui status transaksi.");
      }

      const updatedReceipt = json.data as PdamTransactionReceipt;
      setReceipt(updatedReceipt);
      if (updatedReceipt.status === "SUCCESS") {
        await loadBootstrap(userId);
        if (onSuccess) onSuccess();
        showToast("Pembayaran PDAM telah dikonfirmasi berhasil.");
      }
    } catch (err: unknown) {
      showToast(
        err instanceof Error
          ? err.message
          : "Gagal memeriksa pembaruan status."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const goBack = () => {
    switch (step) {
      case "customer":
        setStep("provider");
        break;
      case "bill":
        setStep("customer");
        break;
      case "funding":
        setStep("bill");
        break;
      case "review":
        setStep("funding");
        break;
      case "pin":
        setPin("");
        setPinError("");
        setStep("review");
        break;
      default:
        setStep("provider");
    }
  };

  const showBack = !["provider", "result"].includes(step);
  const canProceedCustomer = customerId.length === 10 && !isCheckingBill;
  const canProceedFunding =
    !!selectedSource &&
    !!inquiryResult &&
    selectedSource.balance >= inquiryResult.totalAmount;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#072617]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Pembayaran PDAM U-LET"
    >
      <section className="relative w-full max-w-[780px] max-h-[92dvh] bg-white rounded-[22px] shadow-2xl border border-[#dce8df] flex flex-col overflow-hidden animate-scaleUp">
        {/* Stay-at-Top Header (3 kolom simetris: Kembali | PDAM | X) */}
        <header className="h-16 px-4 sm:px-6 border-b border-[#eaf1ec] grid grid-cols-3 items-center shrink-0 bg-white">
          <div className="flex justify-start">
            {showBack && (
              <button
                type="button"
                onClick={goBack}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#f3f8f2] hover:bg-[#e7f3e4] text-xs font-extrabold text-[#1c5c39] transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali</span>
              </button>
            )}
          </div>

          <span className="text-center font-heading font-extrabold text-base sm:text-lg text-[#022f3a]">
            PDAM
          </span>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleClose}
              aria-label="Tutup Pembayaran PDAM"
              className="w-9 h-9 rounded-xl bg-[#f4f7f5] hover:bg-[#e8eeea] text-[#3a5458] grid place-items-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 sm:px-7 py-5 bg-white min-h-[260px]"
        >
          {isLoading && provinces.length === 0 ? (
            <div className="py-16 flex items-center justify-center">
              <UletLoader size="lg" label="Memuat layanan Pembayaran PDAM..." />
            </div>
          ) : step === "provider" ? (
            <Step1PdamProvider
              provinces={provinces}
              searchValue={provinceSearch}
              onChangeSearch={setProvinceSearch}
              onSelectProvince={handleSelectProvince}
            />
          ) : step === "customer" && selectedProvince ? (
            <Step2PdamCustomer
              selectedProvince={selectedProvince}
              customerId={customerId}
              registeredPhoneFormatted={currentUser.phoneFormatted}
              isChecking={isCheckingBill}
              lookupError={lookupError}
              onChangeRegion={() => {
                setCustomerId("");
                setLookupError("");
                setInquiryResult(null);
                setStep("provider");
              }}
              onChangeCustomerId={(val) => {
                setCustomerId(val);
                if (lookupError) setLookupError("");
              }}
            />
          ) : step === "bill" && inquiryResult ? (
            <Step3PdamBill inquiry={inquiryResult} />
          ) : step === "funding" && inquiryResult ? (
            <Step4PdamFunding
              totalAmount={inquiryResult.totalAmount}
              sources={sources}
              selectedSourceId={selectedSourceId}
              onSelectSource={setSelectedSourceId}
            />
          ) : step === "review" && inquiryResult && selectedSource ? (
            <Step5PdamReview
              inquiry={inquiryResult}
              source={selectedSource}
              previewTimeIso={reviewTimestampIso}
            />
          ) : step === "pin" && inquiryResult ? (
            <Step6PdamPin
              totalPayment={inquiryResult.totalAmount}
              pin={pin}
              pinError={pinError}
              simulatePending={simulatePending}
              simulateFailed={simulateFailed}
              isDemo={currentUser.isDemo}
              isSubmitting={isSubmitting}
              onChangePin={(next) => {
                setPin(next);
                if (pinError) setPinError("");
              }}
              onTogglePending={setSimulatePending}
              onToggleFailed={setSimulateFailed}
              onSubmitPin={() => void handleConfirmPinPayment()}
            />
          ) : step === "result" && receipt ? (
            <Step7PdamResult receipt={receipt} receiptRef={receiptRef} />
          ) : null}
        </main>

        {/* Stay-at-Bottom Footer (disembunyikan pada Step 1 Pilih PDAM sesuai WF 19) */}
        {step === "customer" && (
          <footer className="px-4 sm:px-7 py-3.5 border-t border-[#eaf1ec] bg-white shrink-0">
            <button
              type="button"
              disabled={!canProceedCustomer}
              onClick={() => void handleCheckBill()}
              className="w-full h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] disabled:bg-[#dce7de] disabled:text-[#7e918b] disabled:cursor-not-allowed text-xs font-extrabold text-[#022f3a] transition-colors cursor-pointer"
            >
              <span>{isCheckingBill ? "Memeriksa Tagihan..." : "Cek Tagihan"}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </footer>
        )}

        {step === "bill" && (
          <footer className="px-4 sm:px-7 py-3.5 border-t border-[#eaf1ec] bg-white shrink-0">
            <button
              type="button"
              onClick={() => setStep("funding")}
              className="w-full h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-xs font-extrabold text-[#022f3a] transition-colors cursor-pointer"
            >
              <span>Bayar Tagihan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </footer>
        )}

        {step === "funding" && (
          <footer className="px-4 sm:px-7 py-3.5 border-t border-[#eaf1ec] bg-white shrink-0">
            <button
              type="button"
              disabled={!canProceedFunding}
              onClick={() => {
                setReviewTimestampIso(new Date().toISOString());
                setStep("review");
              }}
              className="w-full h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] disabled:bg-[#dce7de] disabled:text-[#7e918b] disabled:cursor-not-allowed text-xs font-extrabold text-[#022f3a] transition-colors cursor-pointer"
            >
              <span>Lanjutkan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </footer>
        )}

        {step === "review" && (
          <footer className="px-4 sm:px-7 py-3.5 border-t border-[#eaf1ec] bg-white shrink-0">
            <button
              type="button"
              onClick={() => {
                setPin("");
                setPinError("");
                setStep("pin");
              }}
              className="w-full h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-xs font-extrabold text-[#022f3a] transition-colors cursor-pointer"
            >
              <span>Konfirmasi Pembayaran</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </footer>
        )}

        {step === "pin" && (
          <footer className="px-4 sm:px-7 py-3.5 border-t border-[#eaf1ec] bg-white shrink-0">
            <button
              type="button"
              disabled={pin.length !== 6 || isSubmitting}
              onClick={() => void handleConfirmPinPayment()}
              className="w-full h-11 inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] disabled:bg-[#dce7de] disabled:text-[#7e918b] disabled:cursor-not-allowed text-xs font-extrabold text-[#022f3a] transition-colors cursor-pointer"
            >
              {isSubmitting ? (
                <UletLoader
                  variant="inline"
                  size="sm"
                  tone="on-primary"
                  label="Memproses Pembayaran..."
                />
              ) : (
                <>
                  <span>Konfirmasi</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </footer>
        )}

        {step === "result" && receipt && (
          <footer className="px-4 sm:px-7 py-3.5 border-t border-[#eaf1ec] bg-white shrink-0">
            {receipt.status === "SUCCESS" ? (
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={resetAllFlow}
                  className="flex-1 h-11 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-xs font-extrabold text-[#022f3a] transition-colors cursor-pointer"
                >
                  Selesai
                </button>
                <button
                  type="button"
                  aria-label="Download bukti pembayaran PDAM"
                  onClick={() => {
                    showToast("Mengunduh bukti pembayaran PDAM (.png)...");
                    void triggerPdamReceiptDownload(receiptRef.current, receipt);
                  }}
                  className="w-11 h-11 rounded-xl border border-[#d6e4da] bg-[#f4fbf1] hover:bg-[#e5f4e0] text-[#17683f] grid place-items-center transition-colors shrink-0 cursor-pointer"
                >
                  <Download className="w-5 h-5" />
                </button>
              </div>
            ) : receipt.status === "PENDING" ? (
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => void handleRefreshPending()}
                className="w-full h-11 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] disabled:opacity-60 text-xs font-extrabold text-[#022f3a] transition-colors cursor-pointer"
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
            ) : (
              <button
                type="button"
                onClick={() => {
                  setPin("");
                  setPinError("");
                  setSimulatePending(false);
                  setSimulateFailed(false);
                  setStep("pin");
                }}
                className="w-full h-11 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-xs font-extrabold text-[#022f3a] transition-colors cursor-pointer"
              >
                Coba Lagi
              </button>
            )}
          </footer>
        )}

        {toastMsg && (
          <div
            role="status"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-[#073f43] text-white text-xs font-bold shadow-lg"
          >
            {toastMsg}
          </div>
        )}
      </section>
    </div>
  );
};

export default PdamContainer;
