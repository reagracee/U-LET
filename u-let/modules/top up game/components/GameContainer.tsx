"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Download, X } from "lucide-react";
import { UletLoader } from "@/components/brand";
import { readClientSession } from "@/lib/client-session";
import {
  GameAccountDetailEntry,
  GameBootstrapUser,
  GameCatalogItem,
  GameFundingSource,
  GamePromoBannerItem,
  GameStep,
  GameTransactionReceipt,
} from "../types";
import { validateAllGameFields } from "../utils/game-validators";
import { Step1GameSelect } from "./Step1GameSelect";
import { Step2GameDetail } from "./Step2GameDetail";
import { Step3GameFunding } from "./Step3GameFunding";
import { Step4GameReview } from "./Step4GameReview";
import { Step5GamePin } from "./Step5GamePin";
import {
  Step6GameResult,
  triggerGameReceiptDownload,
} from "./Step6GameResult";

interface GameContainerProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
}

export const GameContainer: React.FC<GameContainerProps> = ({
  isOpen = true,
  onClose,
  onSuccess,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const receiptRef = useRef<HTMLDivElement>(null);

  const [userId, setUserId] = useState<string>("user-demo-id");
  const [currentUser, setCurrentUser] = useState<GameBootstrapUser>({
    id: "",
    name: "",
    phone: "",
    isDemo: false,
  });

  const [games, setGames] = useState<GameCatalogItem[]>([]);
  const [banners, setBanners] = useState<GamePromoBannerItem[]>([]);
  const [sources, setSources] = useState<GameFundingSource[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const [step, setStep] = useState<GameStep>("select-game");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedGameCode, setSelectedGameCode] = useState<string>("");
  const [accountValues, setAccountValues] = useState<Record<string, string>>(
    {}
  );
  const [touchedFields, setTouchedFields] = useState<Record<string, boolean>>(
    {}
  );
  const [selectedProductId, setSelectedProductId] = useState<string>("");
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

  const [receipt, setReceipt] = useState<GameTransactionReceipt | null>(null);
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
      const res = await fetch(`/api/game?userId=${encodeURIComponent(uid)}`);
      const json = await res.json();
      if (json.success && json.data) {
        setCurrentUser(json.data.user);
        setGames(json.data.games || []);
        setBanners(json.data.banners || []);
        setSources(json.data.sources || []);
      }
    } catch (err) {
      console.error("Gagal memuat katalog Top Up Game:", err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resetAllState = useCallback(() => {
    setStep("select-game");
    setSearchQuery("");
    setSelectedGameCode("");
    setAccountValues({});
    setTouchedFields({});
    setSelectedProductId("");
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

  const selectedGame = useMemo(
    () => games.find((g) => g.code === selectedGameCode) || null,
    [games, selectedGameCode]
  );

  const selectedProduct = useMemo(
    () =>
      selectedGame?.products.find((p) => p.id === selectedProductId) || null,
    [selectedGame, selectedProductId]
  );

  const selectedSource = useMemo(
    () => sources.find((s) => s.id === selectedSourceId) || null,
    [sources, selectedSourceId]
  );

  const fieldErrors = useMemo(() => {
    if (!selectedGame) return {};
    return validateAllGameFields(
      selectedGame.code,
      selectedGame.accountFields,
      accountValues
    );
  }, [selectedGame, accountValues]);

  const isStep2Valid = Boolean(
    selectedGame && selectedProduct && Object.keys(fieldErrors).length === 0
  );

  const isStep3Valid = Boolean(
    selectedProduct &&
      selectedSource &&
      selectedSource.balance >= selectedProduct.hargaAkhir
  );

  const accountDetailsList: GameAccountDetailEntry[] = useMemo(() => {
    if (!selectedGame) return [];
    return selectedGame.accountFields.map((field) => ({
      key: field.key,
      label: field.label,
      value: (accountValues[field.key] ?? "").trim(),
    }));
  }, [selectedGame, accountValues]);

  const handleSelectGame = (game: GameCatalogItem) => {
    setSelectedGameCode(game.code);
    setAccountValues({});
    setTouchedFields({});
    setSelectedProductId("");
    setSelectedSourceId("");
    setStep("detail");
  };

  const handleGoBack = () => {
    if (step === "detail") {
      setStep("select-game");
    } else if (step === "funding") {
      setStep("detail");
    } else if (step === "review") {
      setStep("funding");
    } else if (step === "pin") {
      setPinError(null);
      setStep("review");
    }
  };

  const handleNextFromStep2 = () => {
    if (!selectedGame) return;
    const allTouched: Record<string, boolean> = {};
    for (const f of selectedGame.accountFields) {
      allTouched[f.key] = true;
    }
    setTouchedFields(allTouched);

    if (Object.keys(fieldErrors).length > 0) {
      const firstErr = Object.values(fieldErrors)[0];
      showToast(firstErr || "Lengkapi detail akun game terlebih dahulu.");
      return;
    }
    if (!selectedProduct) {
      showToast("Pilih produk top up game terlebih dahulu.");
      return;
    }
    setStep("funding");
  };

  const handleNextFromStep3 = () => {
    if (!isStep3Valid) {
      showToast("Pilih sumber dana dengan saldo mencukupi.");
      return;
    }
    setReviewTimestamp(new Date());
    setStep("review");
  };

  const handleConfirmPin = useCallback(async () => {
    if (!selectedGame || !selectedProduct || !selectedSource || pin.length !== 6) {
      return;
    }
    setIsSubmitting(true);
    setPinError(null);

    try {
      const res = await fetch("/api/game", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "purchase",
          userId,
          gameCode: selectedGame.code,
          productId: selectedProduct.id,
          sourceId: selectedSource.id,
          accountDetails: accountValues,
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
      console.error("Gagal memproses top up game:", err);
      showToast("Terjadi kesalahan saat memproses transaksi.");
    } finally {
      setIsSubmitting(false);
    }
  }, [
    selectedGame,
    selectedProduct,
    selectedSource,
    pin,
    userId,
    accountValues,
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
      const res = await fetch("/api/game", {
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
    } catch (err) {
      console.error("Gagal memperbarui status pending:", err);
      showToast("Gagal memperbarui status transaksi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRetryFailed = () => {
    // Sesuai WF 17 6C: kembali ke Step 2 dengan game, detail akun, & produk dipertahankan;
    // reset pilihan sumber dana, PIN, dan checkbox simulasi.
    setSelectedSourceId("");
    setPin("");
    setPinError(null);
    setSimulatePending(false);
    setSimulateFailed(false);
    setSimulateDebitedFailure(false);
    setReceipt(null);
    setStep("detail");
  };

  const handleFinishSuccess = () => {
    resetAllState();
    onClose?.();
  };

  if (!isOpen) return null;

  const showBack =
    step === "detail" ||
    step === "funding" ||
    step === "review" ||
    step === "pin";

  const showFooter = step !== "select-game";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Top Up Game"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#022f3a]/55 backdrop-blur-sm md:p-4"
    >
      {/* Toast dalam Modal */}
      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-20 left-1/2 -translate-x-1/2 z-[60] max-w-[calc(100vw-28px)] px-4 py-2.5 rounded-xl bg-[#063c43] text-white text-xs font-medium shadow-xl text-center"
        >
          {toastMsg}
        </div>
      )}

      {/* Modal Card: 3 zona (Sticky Header, Scrollable Content, Sticky Footer) */}
      <div className="w-full md:w-[min(780px,100%)] h-[100dvh] md:h-[min(900px,94vh)] md:max-h-[94vh] md:rounded-[22px] bg-[#f8fbf8] border border-[#dce8df] shadow-[0_24px_60px_rgba(2,47,58,0.28)] flex flex-col overflow-hidden">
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
            <div className="w-[38px] md:w-[40px]" />
          )}

          <span className="justify-self-center font-heading font-bold text-sm tracking-[0.06em] text-[#009339] uppercase">
            Top Up Game
          </span>

          <button
            type="button"
            aria-label="Tutup Top Up Game"
            onClick={() => {
              resetAllState();
              onClose?.();
            }}
            className="w-9.5 h-9.5 md:w-10 md:h-10 rounded-xl border border-[#e3ece5] bg-[#f7faf7] text-[#3f5e55] grid place-items-center transition hover:bg-[#eaf6e4] hover:border-[#cde5c5] active:scale-95"
          >
            <X className="w-5 h-5" />
          </button>
        </header>

        {/* Scrollable Content */}
        <div
          ref={scrollRef}
          className="flex-1 min-h-0 overflow-y-auto px-4 py-5 md:px-7 md:py-6"
        >
          {isLoading ? (
            <div className="h-full min-h-[260px] flex items-center justify-center text-center">
              <UletLoader size="lg" label="Memuat katalog game U-LET..." />
            </div>
          ) : (
            <>
              {step === "select-game" && (
                <Step1GameSelect
                  games={games}
                  banner={banners[0] || null}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  onSelectGame={handleSelectGame}
                />
              )}

              {step === "detail" && selectedGame && (
                <Step2GameDetail
                  game={selectedGame}
                  accountValues={accountValues}
                  touchedFields={touchedFields}
                  selectedProductId={selectedProductId}
                  onChangeGame={() => setStep("select-game")}
                  onFieldChange={(key, value) =>
                    setAccountValues((prev) => ({ ...prev, [key]: value }))
                  }
                  onFieldBlur={(key) =>
                    setTouchedFields((prev) => ({ ...prev, [key]: true }))
                  }
                  onSelectProduct={setSelectedProductId}
                />
              )}

              {step === "funding" && selectedProduct && (
                <Step3GameFunding
                  totalDue={selectedProduct.hargaAkhir}
                  sources={sources}
                  selectedSourceId={selectedSourceId}
                  onSelectSource={setSelectedSourceId}
                />
              )}

              {step === "review" &&
                selectedGame &&
                selectedProduct &&
                selectedSource && (
                  <Step4GameReview
                    game={selectedGame}
                    product={selectedProduct}
                    accountDetails={accountDetailsList}
                    source={selectedSource}
                    timestamp={reviewTimestamp}
                  />
                )}

              {step === "pin" && selectedProduct && (
                <Step5GamePin
                  totalDue={selectedProduct.hargaAkhir}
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
                <Step6GameResult receipt={receipt} receiptRef={receiptRef} />
              )}
            </>
          )}
        </div>

        {/* Sticky Footer */}
        {showFooter && !isLoading && (
          <footer className="px-4 py-3.5 md:px-6 bg-white border-t border-[#e5ede7] shrink-0">
            {step === "detail" && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleGoBack}
                  className="h-12 rounded-xl border border-[#d7e4dc] bg-white text-[#143f44] text-xs font-bold hover:bg-[#f7fbf6] transition"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  disabled={!isStep2Valid}
                  onClick={handleNextFromStep2}
                  className="h-12 rounded-xl border border-[#6bc648] bg-[#7ed957] text-[#163d28] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition hover:bg-[#8ce36b] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <span>Lanjutkan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === "funding" && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleGoBack}
                  className="h-12 rounded-xl border border-[#d7e4dc] bg-white text-[#143f44] text-xs font-bold hover:bg-[#f7fbf6] transition"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  disabled={!isStep3Valid}
                  onClick={handleNextFromStep3}
                  className="h-12 rounded-xl border border-[#6bc648] bg-[#7ed957] text-[#163d28] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition hover:bg-[#8ce36b] disabled:opacity-45 disabled:cursor-not-allowed"
                >
                  <span>Lanjutkan</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === "review" && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={handleGoBack}
                  className="h-12 rounded-xl border border-[#d7e4dc] bg-white text-[#143f44] text-xs font-bold hover:bg-[#f7fbf6] transition"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  onClick={() => setStep("pin")}
                  className="h-12 rounded-xl border border-[#6bc648] bg-[#7ed957] text-[#163d28] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition hover:bg-[#8ce36b]"
                >
                  <span>Bayar Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}

            {step === "pin" && (
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={handleGoBack}
                  className="h-12 rounded-xl border border-[#d7e4dc] bg-white text-[#143f44] text-xs font-bold hover:bg-[#f7fbf6] transition disabled:opacity-50"
                >
                  Kembali
                </button>
                <button
                  type="button"
                  disabled={pin.length !== 6 || isSubmitting}
                  onClick={() => void handleConfirmPin()}
                  className="h-12 rounded-xl border border-[#6bc648] bg-[#7ed957] text-[#163d28] text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition hover:bg-[#8ce36b] disabled:opacity-45 disabled:cursor-not-allowed"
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

            {step === "result" && receipt && receipt.status === "SUCCESS" && (
              <div className="grid grid-cols-[minmax(0,1fr)_48px] gap-2.5">
                <button
                  type="button"
                  onClick={handleFinishSuccess}
                  className="h-12 rounded-xl border border-[#6bc648] bg-[#7ed957] text-[#163d28] text-xs font-extrabold hover:bg-[#8ce36b] transition"
                >
                  Selesai
                </button>
                <button
                  type="button"
                  aria-label="Unduh bukti transaksi"
                  onClick={() =>
                    void triggerGameReceiptDownload(receiptRef.current, receipt)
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
