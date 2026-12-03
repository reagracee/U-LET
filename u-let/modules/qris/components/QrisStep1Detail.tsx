"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  ChevronDown,
  Sparkles,
  Check,
  AlertCircle,
  PieChart,
  Tag,
} from "lucide-react";
import {
  QRIS_CATEGORIES,
  QrisBudgetSnapshot,
  QrisFundingSource,
  QrisMerchantPayload,
  QrisPromoItem,
  QrisWalletAllocationInput,
} from "../types";
import { ProviderLogo } from "@/components/brand/ProviderLogo";
import {
  computePromoDiscount,
  computeSmartRecommendation,
} from "../utils/smart-recommendation";

interface QrisStep1DetailProps {
  merchant: QrisMerchantPayload;
  fundingSources: QrisFundingSource[];
  activePromos: QrisPromoItem[];
  budgetSnapshot?: QrisBudgetSnapshot | null;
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
  budgetSnapshot,
  onProceed,
}: QrisStep1DetailProps) {
  const [mode, setMode] = useState<"SMART_AUTO_SPLIT" | "CUSTOM_MANUAL">(
    "SMART_AUTO_SPLIT"
  );
  const [isPromoPopoverOpen, setIsPromoPopoverOpen] = useState(false);

  // Manual mode state: mulai kosong sesuai MU 8_QRIS.html (selected = [])
  const [manualSelectedIds, setManualSelectedIds] = useState<string[]>([]);
  const [manualAllocations, setManualAllocations] = useState<
    Record<string, number>
  >({});

  // Kategori transaksi wajib dipilih (kosong di awal sesuai MU 8_QRIS.html)
  const [kategori, setKategori] = useState<string>("");

  // Validasi & Toast inline
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const promoWrapRef = useRef<HTMLDivElement>(null);
  const categoryCardRef = useRef<HTMLDivElement>(null);
  const sourceListRef = useRef<HTMLDivElement>(null);

  const billAmount = merchant.billAmount;

  // Hitung Smart Recommendation berdasarkan saldo & promo aktif terbaru
  const smartPlan = useMemo(() => {
    return computeSmartRecommendation(billAmount, fundingSources, activePromos);
  }, [billAmount, fundingSources, activePromos]);

  // Reset saat merchant berganti
  useEffect(() => {
    setMode("SMART_AUTO_SPLIT");
    setIsPromoPopoverOpen(false);
    setManualSelectedIds([]);
    setManualAllocations({});
    setKategori("");
    setErrorMsg(null);
  }, [merchant]);

  // Tutup popover promo saat klik di luar
  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        promoWrapRef.current &&
        !promoWrapRef.current.contains(e.target as Node)
      ) {
        setIsPromoPopoverOpen(false);
      }
    };
    if (isPromoPopoverOpen) {
      document.addEventListener("mousedown", handleOutside);
    }
    return () => document.removeEventListener("mousedown", handleOutside);
  }, [isPromoPopoverOpen]);

  // Nilai aktif sesuai mode: Smart Recommendation vs Manual
  const activeDiscount =
    mode === "SMART_AUTO_SPLIT" ? smartPlan.totalDiskon : 0;
  const totalPayable =
    mode === "SMART_AUTO_SPLIT" ? smartPlan.totalPayable : billAmount;

  const activeAllocationsMap: Record<string, number> =
    mode === "SMART_AUTO_SPLIT" ? smartPlan.allocations : manualAllocations;

  const activeSelectedIds: string[] =
    mode === "SMART_AUTO_SPLIT"
      ? smartPlan.recommendedSourceIds
      : manualSelectedIds;

  const totalAllocated = useMemo(() => {
    return activeSelectedIds.reduce(
      (sum, id) => sum + (activeAllocationsMap[id] || 0),
      0
    );
  }, [activeSelectedIds, activeAllocationsMap]);

  const remainingToAllocate = totalPayable - totalAllocated;

  const handleModeSwitch = (
    nextMode: "SMART_AUTO_SPLIT" | "CUSTOM_MANUAL"
  ) => {
    setMode(nextMode);
    setErrorMsg(null);
    if (nextMode === "CUSTOM_MANUAL") {
      // Sesuai MU 8_QRIS.html: saat beralih ke Manual, pilihan dan nominal mulai bersih
      setManualSelectedIds([]);
      setManualAllocations({});
    }
  };

  const handleToggleManualSource = (sourceId: string) => {
    if (mode !== "CUSTOM_MANUAL") return;
    setErrorMsg(null);

    if (manualSelectedIds.includes(sourceId)) {
      setManualSelectedIds((prev) => prev.filter((id) => id !== sourceId));
      setManualAllocations((prev) => {
        const copy = { ...prev };
        delete copy[sourceId];
        return copy;
      });
    } else {
      setManualSelectedIds((prev) => [...prev, sourceId]);
      setManualAllocations((prev) => ({
        ...prev,
        [sourceId]: prev[sourceId] || 0,
      }));
    }
  };

  const handleManualInputChange = (sourceId: string, rawValue: string) => {
    if (mode !== "CUSTOM_MANUAL") return;
    setErrorMsg(null);
    const cleaned = rawValue.replace(/\D/g, "");
    const num = cleaned === "" ? 0 : parseInt(cleaned, 10);

    if (!manualSelectedIds.includes(sourceId)) {
      setManualSelectedIds((prev) => [...prev, sourceId]);
    }
    setManualAllocations((prev) => ({
      ...prev,
      [sourceId]: num,
    }));
  };

  // Bagi Rata sesuai MU 8_QRIS.html: membagi nominal rata ke sumber dana terpilih
  const handleBagiRata = () => {
    if (mode !== "CUSTOM_MANUAL") return;
    setErrorMsg(null);

    let targets = [...manualSelectedIds];
    if (targets.length === 0) {
      const affordableIds = fundingSources
        .filter((s) => s.balance > 0)
        .map((s) => s.id);
      targets =
        affordableIds.length > 0
          ? affordableIds
          : fundingSources.map((s) => s.id);
      setManualSelectedIds(targets);
    }

    const n = targets.length;
    if (n === 0) return;

    const base = Math.floor(totalPayable / n);
    let remainder = totalPayable - base * n;
    const nextMap: Record<string, number> = {};

    targets.forEach((id) => {
      const extra = remainder > 0 ? 1 : 0;
      nextMap[id] = base + extra;
      if (remainder > 0) remainder--;
    });

    setManualAllocations(nextMap);
  };

  const handlePayClick = () => {
    setErrorMsg(null);

    if (mode === "SMART_AUTO_SPLIT") {
      if (!smartPlan.isAffordable || activeSelectedIds.length === 0) {
        setErrorMsg(
          "Total saldo sumber dana belum mencukupi untuk pembayaran ini."
        );
        sourceListRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        return;
      }
    } else {
      if (manualSelectedIds.length === 0) {
        setErrorMsg("Pilih minimal satu sumber dana terlebih dahulu.");
        sourceListRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        return;
      }

      for (const id of manualSelectedIds) {
        const val = manualAllocations[id] || 0;
        const src = fundingSources.find((s) => s.id === id);
        if (totalPayable >= 10000 && val < 10000) {
          setErrorMsg(
            `Nominal alokasi untuk ${
              src?.providerName || "sumber dana"
            } minimal Rp10.000.`
          );
          sourceListRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
          return;
        }
        if (src && val > src.balance) {
          setErrorMsg(
            `Saldo ${src.providerName} tidak mencukupi (tersedia Rp${src.balance.toLocaleString(
              "id-ID"
            )}).`
          );
          sourceListRef.current?.scrollIntoView({
            behavior: "smooth",
            block: "center",
          });
          return;
        }
      }

      if (Math.abs(remainingToAllocate) >= 1) {
        setErrorMsg(
          remainingToAllocate > 0
            ? `Sisa alokasi masih kurang Rp${remainingToAllocate.toLocaleString(
                "id-ID"
              )}.`
            : `Total alokasi melebihi pembayaran sebesar Rp${Math.abs(
                remainingToAllocate
              ).toLocaleString("id-ID")}.`
        );
        sourceListRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
        return;
      }
    }

    if (!kategori) {
      setErrorMsg("Pilih kategori transaksi untuk pencatatan Smart Budgeting.");
      categoryCardRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });
      return;
    }

    const allocationsInput: QrisWalletAllocationInput[] = activeSelectedIds
      .map((id) => {
        const src = fundingSources.find((s) => s.id === id);
        const amt = activeAllocationsMap[id] || 0;
        if (!src || amt <= 0) return null;
        const appliedHere =
          mode === "SMART_AUTO_SPLIT" &&
          smartPlan.promoApplied &&
          smartPlan.primarySourceId === src.id;

        return {
          connectionId: src.id,
          providerName: src.providerName,
          nominalAlokasi: amt,
          promoId: appliedHere ? smartPlan.promoApplied?.id || null : null,
          nominalPotonganPromo: appliedHere
            ? smartPlan.promoApplied?.nominalPotongan || 0
            : 0,
        };
      })
      .filter(Boolean) as QrisWalletAllocationInput[];

    onProceed({
      modeAlokasi: mode,
      allocations: allocationsInput,
      totalDiskon: activeDiscount,
      totalBayarAkhir: totalPayable,
      kategoriTransaksi: kategori,
      promoAppliedId:
        mode === "SMART_AUTO_SPLIT"
          ? smartPlan.promoApplied?.id || null
          : null,
    });
  };

  // Info Smart Budgeting untuk kategori terpilih
  const selectedCategoryBudget = useMemo(() => {
    if (!kategori || !budgetSnapshot) return null;
    return (
      budgetSnapshot.categories.find(
        (c) => c.namaKategori.toLowerCase() === kategori.toLowerCase()
      ) || null
    );
  }, [kategori, budgetSnapshot]);

  return (
    <div className="space-y-4 pb-1">
      {/* 1. MERCHANT HERO REV1 (Dark teal gradient persis MU 8_QRIS.html) */}
      <div
        className="relative overflow-hidden rounded-[22px] p-5 text-white shadow-[0_14px_30px_rgba(2,47,58,0.14)]"
        style={{
          background:
            "linear-gradient(155deg, #074148 0%, #085d50 56%, #0b7952 100%)",
        }}
      >
        <div className="pointer-events-none absolute -top-10 -right-10 h-32 w-32 rounded-full bg-[#7ed957]/15 blur-2xl" />

        <div className="relative z-10 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <span className="block text-[10px] font-extrabold tracking-[0.14em] text-[#a5e7ba] uppercase">
              MERCHANT
            </span>
            <b className="mt-1 block truncate font-heading text-lg font-extrabold text-white">
              {merchant.merchantName}
            </b>
            <span className="mt-0.5 block text-xs font-medium text-[#d4eee0]">
              {merchant.acquirer || "QRIS Merchant"}
            </span>
            <small className="mt-1 block font-mono text-[10px] text-[#9ecab8]">
              NMID {merchant.nmid} · {merchant.city || "Jakarta"}
            </small>
          </div>

          <div className="text-right">
            <span className="block text-[10px] font-extrabold tracking-[0.14em] text-[#a5e7ba] uppercase">
              TOTAL TAGIHAN
            </span>
            <strong className="mt-1 block font-heading text-2xl font-black tracking-tight text-white">
              Rp{billAmount.toLocaleString("id-ID")}
            </strong>
          </div>
        </div>
      </div>

      {/* 2. PROMO HUB — SATU-SATUNYA LOKASI PROMO (TEPAT DI ATAS SMART RECOMMENDATION) */}
      <div className="relative" ref={promoWrapRef}>
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setIsPromoPopoverOpen((prev) => !prev)}
            className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-bold shadow-xs transition active:scale-95 ${
              isPromoPopoverOpen
                ? "border-[#009339] bg-[#eef9ea] text-[#022f3a] ring-2 ring-[#7ed957]/30"
                : "border-[#cfe3d4] bg-white text-[#022f3a] hover:border-[#78c85a] hover:bg-[#f7fcf4]"
            }`}
          >
            <span className="grid h-5 w-5 place-items-center rounded-full bg-[#e3f8dc] text-[#009339]">
              <Tag className="h-3 w-3" />
            </span>
            <span>Promo Hub</span>
            <span className="rounded-full bg-[#07444a] px-2 py-0.5 text-[10px] font-extrabold text-[#d8ffbd]">
              {activePromos.length} PROMO
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#58736a] transition-transform ${
                isPromoPopoverOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {mode === "SMART_AUTO_SPLIT" && smartPlan.promoApplied && (
            <span className="rounded-full bg-[#edf8e9] px-2.5 py-1 text-[10px] font-extrabold text-[#1a7437]">
              Hemat Rp{smartPlan.totalDiskon.toLocaleString("id-ID")} (
              {smartPlan.promoApplied.providerName})
            </span>
          )}
        </div>

        {/* Floating Promo Hub Popover (Grid 3 kolom persis MU 8_QRIS.html) */}
        {isPromoPopoverOpen && (
          <div className="absolute left-0 top-full z-40 mt-2 w-full rounded-[20px] border border-[#dce8de] bg-white p-4 shadow-[0_18px_40px_rgba(2,47,58,0.18)]">
            <div className="mb-3 flex items-center justify-between border-b border-[#edf3ec] pb-2">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#009339]" />
                <strong className="text-xs font-extrabold text-[#022f3a]">
                  Promo Aktif Mitra Pembayaran
                </strong>
              </div>
              <button
                type="button"
                onClick={() => setIsPromoPopoverOpen(false)}
                className="text-[11px] font-bold text-[#62777b] hover:text-[#022f3a]"
              >
                Tutup
              </button>
            </div>

            {activePromos.length === 0 ? (
              <p className="py-4 text-center text-xs text-[#71858a]">
                Belum ada promo QRIS aktif saat ini.
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {activePromos.map((promo) => {
                  const estDiscount = computePromoDiscount(promo, billAmount);
                  const isEligible = billAmount >= promo.minimumTransaksi;
                  const isAppliedNow =
                    mode === "SMART_AUTO_SPLIT" &&
                    smartPlan.promoApplied?.id === promo.id;

                  return (
                    <div
                      key={promo.id}
                      className={`flex flex-col justify-between rounded-2xl border p-3 transition ${
                        isAppliedNow
                          ? "border-[#54b848] bg-[#f3fcef]"
                          : isEligible
                          ? "border-[#dfe9e1] bg-white hover:border-[#88d474]"
                          : "border-[#ebefea] bg-[#fafcf9] opacity-80"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <ProviderLogo
                              id={promo.namaProvider.toLowerCase()}
                              name={promo.namaProvider}
                              size="sm"
                            />
                            <b className="text-xs font-extrabold text-[#022f3a]">
                              {promo.namaProvider}
                            </b>
                          </div>
                          {isAppliedNow && (
                            <span className="rounded-md bg-[#009339] px-1.5 py-0.5 text-[9px] font-extrabold text-white">
                              DIPAKAI
                            </span>
                          )}
                        </div>

                        <p className="mt-2 text-[11px] font-bold leading-snug text-[#022f3a]">
                          {promo.judulPromo}
                        </p>
                        <p className="mt-1 text-[10px] text-[#6d8286]">
                          Min. Rp{promo.minimumTransaksi.toLocaleString("id-ID")}
                        </p>
                        <p className="mt-0.5 text-[10px] text-[#84999d]">
                          {promo.expiryText || promo.deskripsiSyarat}
                        </p>
                      </div>

                      <div className="mt-2 border-t border-[#edf3ec] pt-1.5 text-[10px] font-bold">
                        {isEligible ? (
                          <span className="text-[#009339]">
                            Potongan Rp{estDiscount.toLocaleString("id-ID")}
                          </span>
                        ) : (
                          <span className="text-[#946800]">
                            Kurang Rp
                            {(promo.minimumTransaksi - billAmount).toLocaleString(
                              "id-ID"
                            )}
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. MODE TABS: Smart Recommendation | Manual */}
      <div className="grid grid-cols-2 rounded-[14px] bg-[#edf5ec] p-1">
        <button
          type="button"
          onClick={() => handleModeSwitch("SMART_AUTO_SPLIT")}
          className={`h-9 rounded-[11px] text-xs font-extrabold transition ${
            mode === "SMART_AUTO_SPLIT"
              ? "bg-white text-[#022f3a] shadow-xs"
              : "text-[#58736a] hover:text-[#022f3a]"
          }`}
        >
          Smart Recommendation
        </button>
        <button
          type="button"
          onClick={() => handleModeSwitch("CUSTOM_MANUAL")}
          className={`h-9 rounded-[11px] text-xs font-extrabold transition ${
            mode === "CUSTOM_MANUAL"
              ? "bg-white text-[#022f3a] shadow-xs"
              : "text-[#58736a] hover:text-[#022f3a]"
          }`}
        >
          Manual
        </button>
      </div>

      {/* 4. SMART NOTE / BAGI RATA */}
      {mode === "SMART_AUTO_SPLIT" ? (
        <div className="flex items-start gap-2.5 rounded-2xl border border-[#d4ecd0] bg-[#eef9eb] px-3.5 py-2.5 text-[11px] font-medium text-[#1b5e36]">
          <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#009339]" />
          <p className="leading-relaxed">{smartPlan.reason}</p>
        </div>
      ) : (
        <button
          type="button"
          onClick={handleBagiRata}
          className="flex h-10 w-full items-center justify-center rounded-xl bg-[#e5f8df] text-xs font-extrabold text-[#207639] transition hover:bg-[#d8f4cf] active:scale-[0.99]"
        >
          Bagi Rata
        </button>
      )}

      {/* 5. DAFTAR SUMBER DANA 1-KOLOM (Tanpa link/teks promo per kartu!) */}
      <div ref={sourceListRef} className="space-y-2">
        {fundingSources.map((src) => {
          const isSelected = activeSelectedIds.includes(src.id);
          const allocVal = activeAllocationsMap[src.id] || 0;
          const sisaSaldo = Math.max(0, src.balance - (isSelected ? allocVal : 0));

          return (
            <div
              key={src.id}
              onClick={() => {
                if (mode === "CUSTOM_MANUAL") {
                  handleToggleManualSource(src.id);
                }
              }}
              className={`rounded-2xl border-[1.5px] px-3.5 py-3 transition ${
                mode === "CUSTOM_MANUAL" ? "cursor-pointer" : "cursor-default"
              } ${
                isSelected
                  ? "border-[#68ba48] bg-[#f5fcf1] shadow-xs"
                  : "border-[#dfeae2] bg-white hover:border-[#b7d6be]"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                {/* Kiri: Checkbox + Logo + Nama Provider & No Akun */}
                <div className="flex min-w-0 items-center gap-2.5">
                  <button
                    type="button"
                    disabled={mode === "SMART_AUTO_SPLIT"}
                    aria-label={`Pilih ${src.providerName}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleManualSource(src.id);
                    }}
                    className={`grid h-[18px] w-[18px] shrink-0 place-items-center rounded-[5px] border transition ${
                      isSelected
                        ? "border-[#009339] bg-[#009339] text-white"
                        : "border-[#bfd3c6] bg-white"
                    } ${
                      mode === "SMART_AUTO_SPLIT" ? "opacity-80 cursor-default" : ""
                    }`}
                  >
                    {isSelected && <Check className="h-3 w-3 stroke-[3]" />}
                  </button>

                  <ProviderLogo
                    id={src.providerCode.toLowerCase()}
                    name={src.providerName}
                    size="sm"
                  />

                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-extrabold text-[#022f3a]">
                      {src.providerName}
                    </div>
                    <div className="truncate text-[11px] font-medium text-[#758a8e]">
                      {src.accountNumber}
                    </div>
                  </div>
                </div>

                {/* Kanan: Input Nominal Alokasi */}
                <div
                  className="flex flex-col items-end"
                  onClick={(e) => e.stopPropagation()}
                >
                  <div className="relative">
                    <span className="absolute top-2 left-2.5 text-[11px] font-bold text-[#71858a]">
                      Rp
                    </span>
                    <input
                      type="text"
                      readOnly={mode === "SMART_AUTO_SPLIT"}
                      disabled={mode === "SMART_AUTO_SPLIT" && !isSelected}
                      value={
                        isSelected && allocVal > 0
                          ? allocVal.toLocaleString("id-ID")
                          : mode === "CUSTOM_MANUAL" && allocVal > 0
                          ? allocVal.toLocaleString("id-ID")
                          : ""
                      }
                      onChange={(e) =>
                        handleManualInputChange(src.id, e.target.value)
                      }
                      placeholder={
                        mode === "SMART_AUTO_SPLIT"
                          ? isSelected
                            ? "0"
                            : "-"
                          : "Isi nominal"
                      }
                      className={`h-8 w-32 rounded-xl border pr-2.5 pl-8 text-right text-xs font-extrabold transition focus:outline-none ${
                        mode === "SMART_AUTO_SPLIT"
                          ? isSelected
                            ? "border-[#86cf70] bg-white text-[#022f3a]"
                            : "border-[#edf3ee] bg-[#f7faf6] text-[#9cb0ac]"
                          : isSelected
                          ? "border-[#68ba48] bg-white text-[#022f3a] focus:ring-2 focus:ring-[#7ed957]/30"
                          : "border-[#dce8e0] bg-[#f9fbf8] text-[#5c7276]"
                      }`}
                    />
                  </div>
                </div>
              </div>

              {/* Baris Saldo Bawah Kanan */}
              <div className="mt-1.5 flex items-center justify-end gap-2 text-[10px]">
                <span className="font-semibold text-[#758a8e]">
                  Saldo: Rp{src.balance.toLocaleString("id-ID")}
                </span>
                {isSelected && allocVal > 0 && (
                  <span className="font-bold text-[#009339]">
                    · Sisa: Rp{sisaSaldo.toLocaleString("id-ID")}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 6. RINGKASAN ALOKASI (.summary-box) */}
      <div className="rounded-2xl border border-[#dfeae2] bg-[#f8fbf7] p-4 text-xs">
        <h4 className="mb-2.5 text-[11px] font-extrabold tracking-wider text-[#58736a] uppercase">
          Ringkasan Alokasi
        </h4>
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[#526a6d]">
            <span>Tagihan Merchant</span>
            <span className="font-bold text-[#022f3a]">
              Rp{billAmount.toLocaleString("id-ID")}
            </span>
          </div>

          {activeDiscount > 0 && smartPlan.promoApplied && (
            <div className="flex items-center justify-between font-bold text-[#009339]">
              <span>Promo ({smartPlan.promoApplied.providerName})</span>
              <span>-Rp{activeDiscount.toLocaleString("id-ID")}</span>
            </div>
          )}

          <div className="my-1.5 border-t border-[#e4eee3]" />

          <div className="flex items-center justify-between font-extrabold text-[#022f3a]">
            <span>Total Pembayaran</span>
            <span>Rp{totalPayable.toLocaleString("id-ID")}</span>
          </div>

          <div className="flex items-center justify-between text-[#526a6d]">
            <span>Total Alokasi</span>
            <span className="font-bold text-[#022f3a]">
              Rp{totalAllocated.toLocaleString("id-ID")}
            </span>
          </div>

          <div className="flex items-center justify-between font-extrabold">
            <span className="text-[#526a6d]">Sisa</span>
            <span
              className={
                Math.abs(remainingToAllocate) < 1
                  ? "text-[#009339]"
                  : "text-[#d97706]"
              }
            >
              Rp{remainingToAllocate.toLocaleString("id-ID")}
            </span>
          </div>
        </div>
      </div>

      {/* 7. KATEGORI TRANSAKSI — TERHUBUNG LANGSUNG DENGAN SMART BUDGETING */}
      <div
        ref={categoryCardRef}
        className="rounded-2xl border border-[#dfeae2] bg-white p-4"
      >
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="text-xs font-extrabold text-[#022f3a]">
            Kategori Transaksi
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#edf8e9] px-2.5 py-0.5 text-[10px] font-bold text-[#1f793b]">
            <PieChart className="h-3 w-3 text-[#009339]" />
            <span>Smart Budgeting</span>
          </span>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QRIS_CATEGORIES.map((cat) => {
            const isSelected = kategori === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setKategori(cat);
                  setErrorMsg(null);
                }}
                className={`rounded-full border px-3 py-1.5 text-[11px] font-bold transition active:scale-95 ${
                  isSelected
                    ? "border-[#009339] bg-[#e6f9e1] text-[#074148] ring-1 ring-[#7ed957]"
                    : "border-[#dce8e0] bg-[#f9fbf9] text-[#526a6d] hover:border-[#9ed68c] hover:text-[#022f3a]"
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Status Anggaran Smart Budgeting untuk kategori terpilih */}
        {selectedCategoryBudget && (
          <div className="mt-3 flex items-center justify-between rounded-xl border border-[#dfeee0] bg-[#f6fbf4] px-3 py-2 text-[11px]">
            <span className="font-semibold text-[#476468]">
              Anggaran {selectedCategoryBudget.namaKategori} (
              {budgetSnapshot?.periodeLabel}):
            </span>
            <span
              className={`font-extrabold ${
                selectedCategoryBudget.sisaKategori - totalPayable < 0
                  ? "text-[#b5423d]"
                  : "text-[#009339]"
              }`}
            >
              Sisa Rp
              {selectedCategoryBudget.sisaKategori.toLocaleString("id-ID")}
            </span>
          </div>
        )}
      </div>

      {/* Pesan validasi apabila ada yang belum lengkap */}
      {errorMsg && (
        <div className="flex items-center gap-2 rounded-xl border border-[#f5c7c4] bg-[#fff1f0] px-3.5 py-2.5 text-xs font-bold text-[#b5423d]">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 8. CTA BUTTON ("Bayar" persis MU 8_QRIS.html) */}
      <button
        type="button"
        onClick={handlePayClick}
        className="flex h-12 w-full items-center justify-center rounded-2xl bg-[#7ed957] text-sm font-black text-[#063c43] shadow-lg shadow-[#7ed957]/30 transition hover:bg-[#8be365] active:scale-[0.99]"
      >
        Bayar
      </button>
    </div>
  );
}
