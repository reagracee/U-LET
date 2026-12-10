"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Download, X } from "lucide-react";
import { Step2PulsaFunding } from "@/modules/top up pulsa/components/Step2PulsaFunding";
import { Step4PulsaPin } from "@/modules/top up pulsa/components/Step4PulsaPin";
import {
  detectOperatorByPhone,
  formatInternationalPhone,
  isValidLocalPhone,
  normalizeLocalPhone,
} from "@/modules/top up pulsa/utils/phone";
import { PulsaOperatorCode } from "@/modules/top up pulsa/types";
import {
  DataPackageBootstrapUser,
  DataPackageFundingSource,
  DataPackageOperatorItem,
  DataPackageReceipt,
  DataPackageStep,
} from "../types";
import { UletLoader } from "@/components/brand";
import { readClientSession } from "@/lib/client-session";
import { Step1DataPackageDetail } from "./Step1DataPackageDetail";
import { Step3DataPackageReview } from "./Step3DataPackageReview";
import {
  Step5DataPackageResult,
  triggerDataPackageReceiptDownload,
} from "./Step5DataPackageResult";

interface DataPackageContainerProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

export const DataPackageContainer: React.FC<DataPackageContainerProps> = ({
  isOpen = true,
  onClose,
  onSuccess,
}) => {
  const router = useRouter();
  const scrollRef = useRef<HTMLDivElement>(null);

  const [userId, setUserId] = useState<string>("user-demo-id");
  const [currentUser, setCurrentUser] = useState<DataPackageBootstrapUser>({
    id: "",
    name: "",
    phone: "",
    isDemo: false,
  });

  const [operators, setOperators] = useState<DataPackageOperatorItem[]>([]);
  const [sources, setSources] = useState<DataPackageFundingSource[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [step, setStep] = useState<DataPackageStep>("detail");
  const [phoneInput, setPhoneInput] = useState<string>(""); // Nilai awal HARUS kosong sesuai WF 16
  const [phoneTouched, setPhoneTouched] = useState<boolean>(false);
  const [manualOperatorCode, setManualOperatorCode] = useState<PulsaOperatorCode | "">("");
  const [selectedPackageId, setSelectedPackageId] = useState<string>("");
  const [selectedSourceId, setSelectedSourceId] = useState<string>("");

  const [reviewTimestamp, setReviewTimestamp] = useState<Date>(
    () => new Date(0)
  );
  const [pin, setPin] = useState<string>("");
  const [simulatePending, setSimulatePending] = useState<boolean>(false);
  const [simulateFailed, setSimulateFailed] = useState<boolean>(false);
  const [simulateDebitedFailure, setSimulateDebitedFailure] =
    useState<boolean>(false);

  const [receipt, setReceipt] = useState<DataPackageReceipt | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 3000);
  }, []);

  const loadBootstrap = useCallback(async (uid: string) => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/paket-data?userId=${encodeURIComponent(uid)}`);
      const json = await res.json();
      if (json.success && json.data) {
        setCurrentUser(json.data.user);
        setOperators(json.data.operators || []);
        setSources(json.data.sources || []);
      }
    } catch (err) {
      console.error("Gagal memuat katalog paket data:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const timer = setTimeout(() => {
      const session = readClientSession();
      const uid = session.userId || "user-demo-id";
      if (session.nama || session.nomorHp) {
        setCurrentUser((prev) => ({
          ...prev,
          id: uid,
          name: session.nama || prev.name,
          phone: session.nomorHp || prev.phone,
        }));
      }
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

  if (!isOpen) return null;

  const normalizedDigits = normalizeLocalPhone(phoneInput);
  const prefix4 = normalizedDigits.length >= 4 ? normalizedDigits.slice(0, 4) : "";
  const detectedOpCode = detectOperatorByPhone(phoneInput);
  const detectedOperator =
    operators.find(
      (op) =>
        (detectedOpCode && op.code === detectedOpCode) ||
        (prefix4 && op.prefixes?.includes(prefix4))
    ) ||
    (manualOperatorCode
      ? operators.find((op) => op.code === manualOperatorCode) || null
      : null);
  const selectedPackage =
    detectedOperator?.packages.find((p) => p.id === selectedPackageId) || null;
  const selectedSource =
    sources.find((s) => s.id === selectedSourceId) || null;

  const totalDue = selectedPackage?.totalPayment || 0;
  const isDetailValid = !!(
    isValidLocalPhone(phoneInput) &&
    detectedOperator &&
    selectedPackage
  );
  const isFundingValid = !!(
    selectedSource &&
    selectedPackage &&
    selectedSource.balance >= totalDue
  );

  const handleClose = () => {
    if (onClose) onClose();
    else router.push("/dashboard");
  };

  const handlePhoneChange = (nextVal: string) => {
    const prevOp = detectOperatorByPhone(phoneInput);
    const nextOp = detectOperatorByPhone(nextVal);
    setPhoneInput(nextVal);
    if (!nextVal.trim()) {
      setPhoneTouched(false);
    } else if (nextVal.replace(/\D/g, "").length >= 7) {
      setPhoneTouched(true);
    }
    if (prevOp !== nextOp || !isValidLocalPhone(nextVal)) {
      if (prevOp !== nextOp) {
        setSelectedPackageId("");
        setManualOperatorCode("");
      }
    }
    if (!nextVal.trim() || nextOp) {
      setManualOperatorCode("");
    }
  };

  const handlePhoneBlur = () => {
    setPhoneTouched(phoneInput.trim().length > 0);
    if (isValidLocalPhone(phoneInput)) {
      setPhoneInput(formatInternationalPhone(phoneInput));
    }
  };

  const handleUseMyNumber = () => {
    const ownFormatted = formatInternationalPhone(currentUser.phone);
    const prevOp = detectOperatorByPhone(phoneInput);
    const nextOp = detectOperatorByPhone(ownFormatted);
    setPhoneInput(ownFormatted);
    setPhoneTouched(true);
    if (prevOp !== nextOp) {
      setSelectedPackageId("");
    }
    setManualOperatorCode("");
  };

  const handleReset = (keepPhone: boolean) => {
    setStep("detail");
    if (!keepPhone) {
      setPhoneInput("");
      setPhoneTouched(false);
    }
    setSelectedPackageId("");
    setSelectedSourceId("");
    setPin("");
    setSimulatePending(false);
    setSimulateFailed(false);
    setSimulateDebitedFailure(false);
    setReceipt(null);
  };

  const handleSubmitPin = async () => {
    if (!detectedOperator || !selectedPackage || !selectedSource) return;
    if (pin.length !== 6) {
      showToast("Masukkan 6 digit PIN keamanan U-LET.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/paket-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "purchase",
          userId: currentUser.id,
          targetPhone: phoneInput,
          operatorCode: detectedOperator.code,
          productId: selectedPackage.id,
          sourceId: selectedSource.id,
          pin,
          simulatePending,
          simulateFailed,
          simulateDebitedFailure,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "PIN tidak sesuai. Silakan coba lagi.");
      }

      const resultReceipt: DataPackageReceipt = json.receipt;
      setReceipt(resultReceipt);
      setPin("");
      await loadBootstrap(userId);

      if (resultReceipt.status === "SUCCESS") {
        setStep("success");
        if (onSuccess) onSuccess();
      } else if (resultReceipt.status === "PENDING") {
        setStep("pending");
      } else {
        setStep("failed");
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "PIN tidak sesuai. Silakan coba lagi.");
      setPin("");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRefreshPending = async () => {
    if (!receipt || receipt.status !== "PENDING") return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/paket-data", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "refresh_status",
          userId: currentUser.id,
          transactionId: receipt.id,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || "Gagal memeriksa status transaksi.");
      }
      const nextReceipt: DataPackageReceipt = json.receipt;
      setReceipt(nextReceipt);
      await loadBootstrap(userId);
      if (nextReceipt.status === "SUCCESS") {
        setStep("success");
        showToast("Transaksi paket data terkonfirmasi berhasil.");
        if (onSuccess) onSuccess();
      } else if (nextReceipt.status === "FAILED") {
        setStep("failed");
      }
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : "Gagal memperbarui status transaksi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const goBack = () => {
    if (step === "funding") setStep("detail");
    else if (step === "review") setStep("funding");
    else if (step === "pin") {
      setPin("");
      setStep("review");
    }
  };

  const showBack = ["funding", "review", "pin"].includes(step);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-[#072617]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Isi Paket Data U-LET"
    >
      <section className="relative w-full max-w-[780px] h-[min(90vh,760px)] bg-white rounded-3xl shadow-2xl border border-[#dce8df] flex flex-col overflow-hidden animate-scaleUp">
        {/* Top Fixed Header */}
        <header className="h-16 px-4 sm:px-6 border-b border-[#eaf1ec] flex items-center justify-between shrink-0 bg-white">
          <div className="w-24 flex items-center">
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

          <span className="font-heading font-extrabold text-base sm:text-lg text-[#022f3a]">
            Isi Paket Data
          </span>

          <div className="w-24 flex justify-end">
            <button
              type="button"
              onClick={handleClose}
              aria-label="Tutup Isi Paket Data"
              title="Tutup"
              className="w-9 h-9 rounded-xl bg-[#f4f7f5] hover:bg-[#e8eeea] text-[#3a5458] grid place-items-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <main
          ref={scrollRef}
          className="flex-1 overflow-y-auto px-4 sm:px-6 py-5 bg-white"
        >
          {isLoading && operators.length === 0 ? (
            <div className="py-16 flex items-center justify-center">
              <UletLoader
                size="lg"
                label="Memuat katalog operator dan paket data..."
              />
            </div>
          ) : step === "detail" ? (
            <Step1DataPackageDetail
              phoneInput={phoneInput}
              phoneTouched={phoneTouched}
              userSavedPhone={currentUser.phone}
              detectedOperator={detectedOperator}
              availableOperators={operators}
              selectedPackageId={selectedPackageId}
              onPhoneChange={handlePhoneChange}
              onPhoneBlur={handlePhoneBlur}
              onUseMyNumber={handleUseMyNumber}
              onSelectManualOperator={(code) => {
                setManualOperatorCode(code);
                setSelectedPackageId("");
              }}
              onSelectPackage={setSelectedPackageId}
            />
          ) : step === "funding" ? (
            <Step2PulsaFunding
              totalDue={totalDue}
              sources={sources}
              selectedSourceId={selectedSourceId}
              onSelectSource={setSelectedSourceId}
            />
          ) : step === "review" &&
            detectedOperator &&
            selectedPackage &&
            selectedSource ? (
            <Step3DataPackageReview
              targetPhone={phoneInput}
              operator={detectedOperator}
              pkg={selectedPackage}
              source={selectedSource}
              transactionAt={reviewTimestamp}
            />
          ) : step === "pin" ? (
            <Step4PulsaPin
              totalDue={totalDue}
              itemLabel="pembelian paket data"
              pin={pin}
              simulatePending={simulatePending}
              simulateFailed={simulateFailed}
              simulateDebitedFailure={simulateDebitedFailure}
              isDemoUser={currentUser.isDemo}
              isSubmitting={isSubmitting}
              onChangePin={setPin}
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
              onSubmitPin={handleSubmitPin}
            />
          ) : receipt ? (
            <Step5DataPackageResult receipt={receipt} showToast={showToast} />
          ) : null}
        </main>

        {/* Sticky Footer */}
        <footer className="px-4 sm:px-6 py-3.5 border-t border-[#eaf1ec] bg-white shrink-0">
          {step === "detail" && (
            <button
              type="button"
              disabled={!isDetailValid}
              onClick={() => setStep("funding")}
              className="w-full inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] disabled:bg-[#dce7de] disabled:text-[#7e918b] disabled:cursor-not-allowed text-xs font-extrabold text-[#022f3a] transition-colors cursor-pointer"
            >
              <span>Lanjutkan</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}

          {step === "funding" && (
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={goBack}
                className="py-3 px-4 rounded-xl border border-[#d6e4da] bg-white hover:bg-[#f6faf6] text-xs font-extrabold text-[#022f3a] cursor-pointer"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={!isFundingValid}
                onClick={() => {
                  setReviewTimestamp(new Date());
                  setStep("review");
                }}
                className="py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] disabled:bg-[#dce7de] disabled:text-[#7e918b] disabled:cursor-not-allowed text-xs font-extrabold text-[#022f3a] cursor-pointer"
              >
                Lanjutkan
              </button>
            </div>
          )}

          {step === "review" && (
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={goBack}
                className="py-3 px-4 rounded-xl border border-[#d6e4da] bg-white hover:bg-[#f6faf6] text-xs font-extrabold text-[#022f3a] cursor-pointer"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={() => {
                  setPin("");
                  setStep("pin");
                }}
                className="inline-flex items-center justify-center gap-1.5 py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-xs font-extrabold text-[#022f3a] cursor-pointer"
              >
                <span>Konfirmasi Pembayaran</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {step === "pin" && (
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={goBack}
                className="py-3 px-4 rounded-xl border border-[#d6e4da] bg-white hover:bg-[#f6faf6] text-xs font-extrabold text-[#022f3a] cursor-pointer"
              >
                Kembali
              </button>
              <button
                type="button"
                disabled={pin.length !== 6 || isSubmitting}
                onClick={handleSubmitPin}
                className="py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] disabled:bg-[#dce7de] disabled:text-[#7e918b] disabled:cursor-not-allowed text-xs font-extrabold text-[#022f3a] cursor-pointer"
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

          {step === "success" && (
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => handleReset(false)}
                className="flex-1 py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-xs font-extrabold text-[#022f3a] cursor-pointer"
              >
                Selesai
              </button>
              <button
                type="button"
                onClick={triggerDataPackageReceiptDownload}
                aria-label="Unduh bukti transaksi"
                title="Unduh bukti transaksi"
                className="w-11 h-11 rounded-xl border border-[#d6e4da] bg-white hover:bg-[#f5faf3] text-[#022f3a] grid place-items-center shrink-0 cursor-pointer"
              >
                <Download className="w-5 h-5" />
              </button>
            </div>
          )}

          {step === "pending" && (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={handleRefreshPending}
              className="w-full py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] disabled:bg-[#dce7de] text-xs font-extrabold text-[#022f3a] cursor-pointer"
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

          {step === "failed" && (
            <button
              type="button"
              onClick={() => handleReset(true)}
              className="w-full py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ec948] text-xs font-extrabold text-[#022f3a] cursor-pointer"
            >
              Coba Lagi
            </button>
          )}
        </footer>

        {/* Toast */}
        {toastMsg && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] px-4 py-2.5 rounded-xl bg-[#022f3a] text-white text-xs font-semibold shadow-lg"
          >
            {toastMsg}
          </div>
        )}
      </section>
    </div>
  );
};
