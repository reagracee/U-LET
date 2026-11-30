"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Sparkles,
  Store,
  Layers,
  SlidersHorizontal,
  Split,
  AlertCircle,
  CheckCircle,
  HelpCircle,
  ArrowRight,
  Info,
} from "lucide-react";
import {
  QrisFundingSource,
  QrisMerchantPayload,
  QrisPromoItem,
  QRIS_CATEGORIES,
  QrisWalletAllocationInput,
} from "../types";
import { ProviderLogo } from "@/components/brand/ProviderLogo";
import { QrisService } from "../services/qris.service";

interface QrisStep1DetailProps {
  merchant: QrisMerchantPayload;
  fundingSources: QrisFundingSource[];
  activePromos: QrisPromoItem[];
  onOpenPromoHub: () => void;
  onProceed: (data: {
    modeAlokasi: "SMART_AUTO_SPLIT" | "CUSTOM_MANUAL";
    allocations: QrisWalletAllocationInput[];
    totalDiskon: number;
    totalBayarAkhir: number;
    kategoriTransaksi: string;
    promoAppliedId?: string | null;
  }) => void;
}

export function QrisStep1Detail({
  merchant,
  fundingSources,
  activePromos,
  onOpenPromoHub,
  onProceed,
}: QrisStep1DetailProps) {
  const [mode, setMode] = useState<"SMART_AUTO_SPLIT" | "CUSTOM_MANUAL">(
    "SMART_AUTO_SPLIT"
  );
  const [selectedSourceIds, setSelectedSourceIds] = useState<string[]>([]);
  const [manualAllocations, setManualAllocations] = useState<
    Record<string, number>
  >({});
  const [kategoriTransaksi, setKategoriTransaksi] = useState<string>("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const sourcesRef = useRef<HTMLDivElement>(null);
  const categoryRef = useRef<HTMLDivElement>(null);

  // Compute Smart Recommendation
  const smartRecommendation = useMemo(() => {
    return QrisService.calculateSmartSplit(merchant.billAmount, fundingSources);
  }, [merchant.billAmount, fundingSources]);

  // Initial setup for Smart Mode
  useEffect(() => {
    if (mode === "SMART_AUTO_SPLIT") {
      const recId = smartRecommendation.recommendedSourceId;
      setSelectedSourceIds([recId]);
      setManualAllocations(smartRecommendation.allocations);
    } else {
      // In manual mode default to picking the top source or reset
      if (selectedSourceIds.length === 0 && fundingSources.length > 0) {
        setSelectedSourceIds([fundingSources[0].id]);
        setManualAllocations({
          [fundingSources[0].id]: merchant.billAmount,
        });
      }
    }
  }, [mode, smartRecommendation]);

  // Determine promo discount
  const { appliedPromo, diskonPromo, totalBayarAkhir } = useMemo(() => {
    if (mode === "SMART_AUTO_SPLIT") {
      const promo = smartRecommendation.promoApplied;
      const diskon = promo ? promo.nominalPotongan : 0;
      return {
        appliedPromo: promo,
        diskonPromo: diskon,
        totalBayarAkhir: Math.max(0, merchant.billAmount - diskon),
      };
    } else {
      // In Manual mode: promo only applies if EXACTLY ONE source is selected and it has an applicable promo
      if (selectedSourceIds.length === 1) {
        const source = fundingSources.find(
          (s) => s.id === selectedSourceIds[0]
        );
        if (
          source?.promoApplicable &&
          merchant.billAmount >= source.promoApplicable.minimumTransaksi
        ) {
          const diskon = source.promoApplicable.nominalPotongan;
          return {
            appliedPromo: {
              id: source.promoApplicable.id,
              providerName: source.providerName,
              nominalPotongan: diskon,
            },
            diskonPromo: diskon,
            totalBayarAkhir: Math.max(0, merchant.billAmount - diskon),
          };
        }
      }
      return {
        appliedPromo: null,
        diskonPromo: 0,
        totalBayarAkhir: merchant.billAmount,
      };
    }
  }, [mode, smartRecommendation, selectedSourceIds, fundingSources, merchant.billAmount]);

  // Calculate total allocated and remaining
  const totalAllocated = useMemo(() => {
    return selectedSourceIds.reduce((sum, id) => {
      return sum + (manualAllocations[id] || 0);
    }, 0);
  }, [selectedSourceIds, manualAllocations]);

  const sisaAlokasi = totalBayarAkhir - totalAllocated;

  // Manual Checkbox Toggle
  const handleToggleSource = (sourceId: string) => {
    if (mode === "SMART_AUTO_SPLIT") return;

    setErrorMessage(null);
    let nextSelected: string[];
    if (selectedSourceIds.includes(sourceId)) {
      nextSelected = selectedSourceIds.filter((id) => id !== sourceId);
    } else {
      nextSelected = [...selectedSourceIds, sourceId];
    }
    setSelectedSourceIds(nextSelected);

    // If exactly 1 source is chosen, auto-fill it with totalBayarAkhir
    if (nextSelected.length === 1) {
      setManualAllocations({
        [nextSelected[0]]: totalBayarAkhir,
      });
    }
  };

  // Manual Input Change
  const handleAllocationChange = (sourceId: string, valStr: string) => {
    setErrorMessage(null);
    const cleaned = valStr.replace(/\D/g, "");
    const val = cleaned === "" ? 0 : parseInt(cleaned, 10);
    setManualAllocations((prev) => ({
      ...prev,
      [sourceId]: val,
    }));
  };

  // Bagi Rata Handler
  const handleBagiRata = () => {
    setErrorMessage(null);
    if (selectedSourceIds.length === 0) {
      setErrorMessage("Pilih minimal satu sumber dana untuk dibagi rata.");
      return;
    }

    const n = selectedSourceIds.length;
    const baseShare = Math.floor(totalBayarAkhir / n);
    const remainder = totalBayarAkhir % n;

    // Check balances
    const newAlloc: Record<string, number> = {};
    for (let i = 0; i < n; i++) {
      const id = selectedSourceIds[i];
      const source = fundingSources.find((s) => s.id === id);
      const allocated = baseShare + (i === 0 ? remainder : 0);

      if (source && allocated > source.balance) {
        setErrorMessage(
          `Saldo ${source.providerName} tidak mencukupi untuk pembagian rata (Butuh Rp${allocated.toLocaleString("id-ID")}, Saldo Rp${source.balance.toLocaleString("id-ID")}).`
        );
        return;
      }
      newAlloc[id] = allocated;
    }

    setManualAllocations(newAlloc);
  };

  // Submit Handler
  const handleBayarClick = () => {
    setErrorMessage(null);

    if (selectedSourceIds.length === 0) {
      setErrorMessage("Pilih setidaknya satu sumber dana pembayaran.");
      sourcesRef.current?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    // Check if any allocated amount > balance
    for (const id of selectedSourceIds) {
      const alloc = manualAllocations[id] || 0;
      const source = fundingSources.find((s) => s.id === id);
      if (source && alloc > source.balance) {
        setErrorMessage(
          `Alokasi pada ${source.providerName} melebihi saldo tersedia.`
        );
        sourcesRef.current?.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }

    // Check allocation balance
    if (Math.abs(sisaAlokasi) > 0) {
      if (sisaAlokasi > 0) {
        setErrorMessage(
          `Alokasi saldo kurang Rp${sisaAlokasi.toLocaleString("id-ID")}. Total alokasi harus pas Rp${totalBayarAkhir.toLocaleString("id-ID")}.`
        );
      } else {
        setErrorMessage(
          `Alokasi saldo berlebih Rp${Math.abs(sisaAlokasi).toLocaleString("id-ID")}. Total alokasi harus pas Rp${totalBayarAkhir.toLocaleString("id-ID")}.`
        );
      }
      sourcesRef.current?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    // Check category
    if (!kategoriTransaksi) {
      setErrorMessage("Silakan pilih Kategori Transaksi terlebih dahulu.");
      categoryRef.current?.scrollIntoView({ behavior: "smooth" });
      return;
    }

    // Package allocations
    const finalAllocations: QrisWalletAllocationInput[] = selectedSourceIds.map(
      (id) => {
        const source = fundingSources.find((s) => s.id === id);
        const isSinglePromo =
          appliedPromo &&
          source?.providerName === appliedPromo.providerName;
        return {
          connectionId: id,
          providerName: source?.providerName || "U-LET",
          nominalAlokasi: manualAllocations[id] || 0,
          promoId: isSinglePromo ? appliedPromo.id : null,
          nominalPotonganPromo: isSinglePromo
            ? appliedPromo.nominalPotongan
            : 0,
        };
      }
    );

    onProceed({
      modeAlokasi: mode,
      allocations: finalAllocations,
      totalDiskon: diskonPromo,
      totalBayarAkhir,
      kategoriTransaksi,
      promoAppliedId: appliedPromo?.id || null,
    });
  };

  const progressPercent = Math.min(
    100,
    Math.max(0, (totalAllocated / (totalBayarAkhir || 1)) * 100)
  );

  return (
    <div className="space-y-5">
      {/* SECTION 1: MERCHANT INFO CARD */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-[#dfeae2] bg-gradient-to-r from-white to-[#f9fcf8] p-4 shadow-xs sm:flex-row sm:items-center">
        <div className="flex items-start gap-3">
          <div className="grid h-11 w-11 flex-shrink-0 place-items-center rounded-xl bg-[#eaf5e7] text-[#009339]">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-[#009339]">
              MERCHANT TERDETEKSI · {merchant.acquirer || "QRIS Official"}
            </div>
            <h3 className="font-heading text-base font-bold text-[#022f3a]">
              {merchant.merchantName}
            </h3>
            <p className="text-xs text-[#71858a]">
              {merchant.nmid} · {merchant.city}
            </p>
          </div>
        </div>

        <div className="border-t border-[#edf2ec] pt-2 sm:border-t-0 sm:pt-0 sm:text-right">
          <span className="text-[10px] font-bold text-[#81928d]">
            Total Tagihan
          </span>
          <div className="font-heading text-lg font-black text-[#022f3a]">
            Rp{merchant.billAmount.toLocaleString("id-ID")}
          </div>
        </div>
      </div>

      {/* SECTION 2: PROMO HUB CTA */}
      <div className="flex items-center justify-between rounded-xl border border-[#cbe5c2] bg-[#edf8e9] p-3 text-xs">
        <div className="flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-[#009339]" />
          <span className="font-bold text-[#1f793b]">
            Promo Hub ({activePromos.length} PROMO TERSEDIA)
          </span>
        </div>
        <button
          type="button"
          onClick={onOpenPromoHub}
          className="rounded-lg bg-white px-3 py-1 font-extrabold text-[#009339] shadow-xs transition hover:bg-[#f4fbf0]"
        >
          Lihat Promo
        </button>
      </div>

      {/* SECTION 3: METODE ALOKASI TABS */}
      <div>
        <div className="flex gap-2 rounded-xl bg-[#eef4ec] p-1 text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode("SMART_AUTO_SPLIT")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 transition ${
              mode === "SMART_AUTO_SPLIT"
                ? "bg-white text-[#022f3a] shadow-xs font-extrabold"
                : "text-[#62777b] hover:text-[#022f3a]"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-[#009339]" />
            <span>Smart Recommendation</span>
          </button>
          <button
            type="button"
            onClick={() => setMode("CUSTOM_MANUAL")}
            className={`flex flex-1 items-center justify-center gap-2 rounded-lg py-2.5 transition ${
              mode === "CUSTOM_MANUAL"
                ? "bg-white text-[#022f3a] shadow-xs font-extrabold"
                : "text-[#62777b] hover:text-[#022f3a]"
            }`}
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#009339]" />
            <span>Kustom Manual</span>
          </button>
        </div>

        {/* Note / Helper banner */}
        {mode === "SMART_AUTO_SPLIT" ? (
          <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-[#edf8e9] p-3 text-[11px] text-[#22723a]">
            <Info className="mt-0.5 h-3.5 w-3.5 flex-shrink-0" />
            <p className="leading-relaxed">
              {smartRecommendation.reason}
            </p>
          </div>
        ) : (
          <div className="mt-2.5 flex items-center justify-between">
            <span className="text-xs font-bold text-[#62777b]">
              Pilih satu atau lebih sumber dana:
            </span>
            <button
              type="button"
              onClick={handleBagiRata}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#cbe5c2] bg-[#f4fbf0] px-2.5 py-1 text-[11px] font-bold text-[#1f793b] transition hover:bg-[#e4f6df]"
            >
              <Split className="h-3 w-3" />
              <span>Bagi Rata</span>
            </button>
          </div>
        )}
      </div>

      {/* SECTION 3B: DAFTAR SUMBER DANA */}
      <div ref={sourcesRef} className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        {fundingSources.map((source) => {
          const isSelected = selectedSourceIds.includes(source.id);
          const currentAlloc = manualAllocations[source.id] || 0;
          const remainingBalance = source.balance - currentAlloc;
          const isNegative = remainingBalance < 0;

          return (
            <div
              key={source.id}
              onClick={() => mode === "CUSTOM_MANUAL" && handleToggleSource(source.id)}
              className={`relative flex flex-col justify-between rounded-2xl border p-3.5 transition ${
                isSelected
                  ? "border-[#7ed957] bg-[#fbfff9] shadow-xs"
                  : "border-[#e0eae2] bg-white opacity-85 hover:border-[#b8d6bc]"
              } ${mode === "CUSTOM_MANUAL" ? "cursor-pointer" : ""}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <ProviderLogo
                    id={source.providerCode.toLowerCase()}
                    name={source.providerName}
                    size="md"
                  />
                  <div>
                    <h4 className="text-xs font-bold text-[#022f3a]">
                      {source.providerName}
                    </h4>
                    <span className="text-[10px] text-[#71858a]">
                      Saldo: Rp{source.balance.toLocaleString("id-ID")}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {mode === "CUSTOM_MANUAL" && (
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => handleToggleSource(source.id)}
                      onClick={(e) => e.stopPropagation()}
                      className="h-4 w-4 rounded-sm accent-[#009339]"
                    />
                  )}
                </div>
              </div>

              {/* Promo indicator - penjelasan lengkap ada di Promo Hub sesuai mockup */}
              {source.promoApplicable && (
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenPromoHub();
                  }}
                  className="mt-2 text-[10px] font-semibold text-[#009339] flex items-center gap-1 cursor-pointer hover:underline"
                >
                  ✨ Ada promo tersedia (Lihat di Promo Hub)
                </div>
              )}

              {/* Input allocation */}
              <div className="mt-3 border-t border-[#f0f5ee] pt-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[11px] font-medium text-[#71858a]">
                    Alokasi:
                  </span>
                  {mode === "SMART_AUTO_SPLIT" ? (
                    <span className="font-heading text-xs font-bold text-[#022f3a]">
                      Rp{currentAlloc.toLocaleString("id-ID")}
                    </span>
                  ) : (
                    <div className="relative">
                      <span className="absolute top-1.5 left-2 text-[10px] font-bold text-[#71858a]">
                        Rp
                      </span>
                      <input
                        type="text"
                        disabled={!isSelected}
                        value={currentAlloc > 0 ? currentAlloc.toLocaleString("id-ID") : ""}
                        placeholder="0"
                        onClick={(e) => e.stopPropagation()}
                        onChange={(e) =>
                          handleAllocationChange(source.id, e.target.value)
                        }
                        className={`w-28 rounded-lg border py-1 pr-2 pl-7 text-right text-xs font-bold transition focus:outline-none ${
                          isSelected
                            ? "border-[#a5d996] bg-white text-[#022f3a] focus:ring-2 focus:ring-[#7ed957]/30"
                            : "border-transparent bg-gray-50 text-gray-400"
                        }`}
                      />
                    </div>
                  )}
                </div>

                {/* Sisa Saldo Berjalan */}
                <div className="mt-1 flex justify-between text-[10px]">
                  <span className="text-[#81928d]">Sisa saldo:</span>
                  <span
                    className={`font-semibold ${
                      isNegative ? "text-[#e75d58]" : "text-[#58736a]"
                    }`}
                  >
                    Rp{remainingBalance.toLocaleString("id-ID")}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* SECTION 4: RINGKASAN ALOKASI */}
      <div className="rounded-2xl border border-[#dfeae2] bg-[#f8faf7] p-4 text-xs">
        <h4 className="font-heading font-bold text-[#022f3a]">
          Ringkasan Alokasi
        </h4>

        <div className="mt-2 space-y-1.5 text-[#62777b]">
          <div className="flex justify-between">
            <span>Total Tagihan:</span>
            <span className="font-semibold text-[#022f3a]">
              Rp{merchant.billAmount.toLocaleString("id-ID")}
            </span>
          </div>

          {diskonPromo > 0 && (
            <div className="flex justify-between text-[#009339]">
              <span>Promo / Diskon:</span>
              <span className="font-bold">
                -Rp{diskonPromo.toLocaleString("id-ID")}
              </span>
            </div>
          )}

          <div className="flex justify-between border-t border-[#e2ece0] pt-1.5 font-bold text-[#022f3a]">
            <span>Total Pembayaran:</span>
            <span className="text-sm text-[#009339]">
              Rp{totalBayarAkhir.toLocaleString("id-ID")}
            </span>
          </div>

          <div className="flex justify-between text-[11px]">
            <span>Total Teralokasi:</span>
            <span className="font-semibold text-[#022f3a]">
              Rp{totalAllocated.toLocaleString("id-ID")}
            </span>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-[#e3ede1]">
          <div
            className={`h-full transition-all duration-300 ${
              sisaAlokasi === 0
                ? "bg-[#009339]"
                : sisaAlokasi < 0
                ? "bg-[#e75d58]"
                : "bg-[#f5c85b]"
            }`}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Status message */}
        <div className="mt-2 flex items-center justify-between text-[11px]">
          <span className="font-medium text-[#71858a]">Sisa Alokasi:</span>
          {sisaAlokasi === 0 ? (
            <span className="inline-flex items-center gap-1 font-bold text-[#009339]">
              <CheckCircle className="h-3 w-3" />
              Alokasi sudah sesuai (Rp0)
            </span>
          ) : sisaAlokasi > 0 ? (
            <span className="font-bold text-[#946800]">
              Kurang Rp{sisaAlokasi.toLocaleString("id-ID")}
            </span>
          ) : (
            <span className="font-bold text-[#e75d58]">
              Lebih Rp{Math.abs(sisaAlokasi).toLocaleString("id-ID")}
            </span>
          )}
        </div>
      </div>

      {/* SECTION 5: KATEGORI TRANSAKSI */}
      <div ref={categoryRef} className="space-y-1.5">
        <label className="text-xs font-bold text-[#022f3a]">
          Kategori Transaksi <span className="text-red-500">*</span>
        </label>
        <p className="text-[11px] text-[#71858a]">
          Pilih kategori untuk pencatatan otomatis transaksi ini
        </p>
        <select
          value={kategoriTransaksi}
          onChange={(e) => {
            setKategoriTransaksi(e.target.value);
            setErrorMessage(null);
          }}
          className="w-full rounded-xl border border-[#dce8e2] bg-white px-3 py-2.5 text-xs font-semibold text-[#022f3a] focus:border-[#7ed957] focus:ring-2 focus:ring-[#7ed957]/30 focus:outline-none"
        >
          <option value="">Pilih kategori transaksi...</option>
          {QRIS_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Floating Error Notification */}
      {errorMessage && (
        <div className="flex items-center gap-2 rounded-xl bg-[#fff0ef] p-3 text-xs font-semibold text-[#b5423d] shadow-xs">
          <AlertCircle className="h-4 w-4 flex-shrink-0 text-[#e75d58]" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* FOOTER CTA */}
      <div className="pt-2">
        <button
          type="button"
          onClick={handleBayarClick}
          className={`flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-extrabold shadow-md transition active:scale-95 ${
            sisaAlokasi === 0 && kategoriTransaksi
              ? "bg-[#7ed957] text-[#063c43] shadow-[#7ed957]/30 hover:bg-[#8ee267]"
              : "bg-[#6ec030]/80 text-[#063c43] hover:bg-[#6ec030]"
          }`}
        >
          <span>Bayar Sekarang</span>
          <ArrowRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
