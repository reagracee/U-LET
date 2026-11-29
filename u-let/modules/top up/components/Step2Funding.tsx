"use client";

import React from "react";
import {
  FundingMode,
  MultiAllocationMap,
  SelectedSourcesMap,
  TopupSourceItem,
} from "../types";
import { ProviderLogo } from "@/components/brand";

interface Step2FundingProps {
  sources: TopupSourceItem[];
  requiredAmount: number;
  mode: FundingMode;
  setMode: (m: FundingMode) => void;
  singleSource: string;
  setSingleSource: (id: string) => void;
  selectedSources: SelectedSourcesMap;
  setSelectedSources: React.Dispatch<React.SetStateAction<SelectedSourcesMap>>;
  allocations: MultiAllocationMap;
  setAllocations: React.Dispatch<React.SetStateAction<MultiAllocationMap>>;
  onBack: () => void;
  onProceed: () => void;
  showToast: (msg: string) => void;
}

export const Step2Funding: React.FC<Step2FundingProps> = ({
  sources,
  requiredAmount,
  mode,
  setMode,
  singleSource,
  setSingleSource,
  selectedSources,
  setSelectedSources,
  allocations,
  setAllocations,
  onBack,
  onProceed,
  showToast,
}) => {
  const formattedRequired = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(requiredAmount);

  // Perhitungan total untuk Multi-Payment
  const checkedSources = sources.filter((s) => selectedSources[s.id]);
  const totalAllocated = checkedSources.reduce(
    (sum, s) => sum + (Number(allocations[s.id]) || 0),
    0
  );
  const remaining = requiredAmount - totalAllocated;

  // Cek apakah ada saldo berjalan yang negatif
  const hasNegativeBalance = checkedSources.some(
    (s) => s.balance - (Number(allocations[s.id]) || 0) < 0
  );

  // Cek apakah semua sumber yang dicentang alokasinya > 0
  const allPositive =
    checkedSources.length > 0 &&
    checkedSources.every((s) => (Number(allocations[s.id]) || 0) > 0);

  const isMultiValid =
    totalAllocated === requiredAmount && !hasNegativeBalance && allPositive;

  // Single source validasi
  const selectedSingle = sources.find((s) => s.id === singleSource);
  const isSingleValid = selectedSingle
    ? selectedSingle.balance >= requiredAmount
    : false;

  const canProceed = mode === "single" ? isSingleValid : isMultiValid;

  // Handler Bagi Rata (WF 10)
  const handleSplitEvenly = () => {
    if (checkedSources.length === 0) {
      showToast("Pilih minimal satu sumber dana terlebih dahulu.");
      return;
    }

    const count = checkedSources.length;
    const baseShare = Math.floor(requiredAmount / count);
    const remainder = requiredAmount - baseShare * count;

    // Cek apakah ada saldo yang tidak mencukupi
    const wouldExceed = checkedSources.some((s, idx) => {
      const share = idx === 0 ? baseShare + remainder : baseShare;
      return s.balance < share;
    });

    if (wouldExceed) {
      showToast(
        "Nominal tidak dapat dibagi rata karena ada saldo sumber yang tidak mencukupi."
      );
      return;
    }

    const nextAlloc: MultiAllocationMap = { ...allocations };
    checkedSources.forEach((s, idx) => {
      nextAlloc[s.id] = idx === 0 ? baseShare + remainder : baseShare;
    });

    setAllocations(nextAlloc);
    showToast("Nominal berhasil dibagi rata ke seluruh sumber terpilih.");
  };

  // Toggle centang sumber pada Multi-Payment
  const handleToggleMultiSource = (sourceId: string) => {
    const isNowChecked = !selectedSources[sourceId];
    setSelectedSources((prev) => ({
      ...prev,
      [sourceId]: isNowChecked,
    }));

    if (!isNowChecked) {
      // Hapus alokasi jika dinonaktifkan
      setAllocations((prev) => {
        const next = { ...prev };
        delete next[sourceId];
        return next;
      });
    }
  };

  // Handler input alokasi nominal
  const handleAllocationChange = (sourceId: string, val: string) => {
    const cleanNum = Number(val.replace(/\D/g, "")) || 0;
    setAllocations((prev) => ({
      ...prev,
      [sourceId]: cleanNum,
    }));
  };

  // Status message untuk Multi-Payment (WF 10)
  const getAllocationMessage = () => {
    if (hasNegativeBalance) {
      return {
        text: "Saldo sumber dana tidak mencukupi. Kurangi alokasi yang berwarna merah untuk melanjutkan.",
        isError: true,
      };
    }
    if (totalAllocated > requiredAmount) {
      return {
        text: "Total alokasi melebihi nominal Top Up.",
        isError: true,
      };
    }
    if (totalAllocated < requiredAmount) {
      return {
        text: "Tambahkan alokasi hingga totalnya sama dengan nominal Top Up.",
        isError: false,
      };
    }
    if (!allPositive) {
      return {
        text: "Isi nominal alokasi untuk setiap sumber yang dipilih.",
        isError: false,
      };
    }
    return {
      text: "Nominal alokasi sudah sesuai dan siap ditinjau.",
      isError: false,
    };
  };

  const statusMsg = getAllocationMessage();

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Mode Switcher Tabs (WF 10 & MU 10) */}
      <div className="funding-choice-grid grid grid-cols-2 gap-3" aria-label="Pilih metode pembayaran">
        <button
          type="button"
          onClick={() => setMode("single")}
          className={`min-h-[64px] p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
            mode === "single"
              ? "bg-[#f1faed] border-[#85c875] text-[#1c5632] shadow-xs ring-1 ring-[#85c875]"
              : "bg-white border-[#dce8df] text-[#365c52] hover:bg-[#f8fbf7] hover:border-[#bfd7bf]"
          }`}
        >
          <div className="w-9 h-9 rounded-xl bg-white border border-[#d8e8da] flex items-center justify-center text-[#2c8345] flex-shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect height="15" rx="2" width="18" x="3" y="5" />
              <path d="M3 8h18M16 14h2M7 5V3h10v2" />
            </svg>
          </div>
          <div>
            <b className="block font-heading font-extrabold text-xs sm:text-sm">
              Pilih Sumber Dana
            </b>
            <small className="block text-[10px] text-[#81948e] font-normal mt-0.5">
              Gunakan satu sumber
            </small>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setMode("multi")}
          className={`min-h-[64px] p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all cursor-pointer ${
            mode === "multi"
              ? "bg-[#f1faed] border-[#85c875] text-[#1c5632] shadow-xs ring-1 ring-[#85c875]"
              : "bg-white border-[#dce8df] text-[#365c52] hover:bg-[#f8fbf7] hover:border-[#bfd7bf]"
          }`}
        >
          <div className="w-9 h-9 rounded-xl bg-white border border-[#d8e8da] flex items-center justify-center text-[#2c8345] flex-shrink-0">
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M22 2 11 13M22 2l-7 20-4-9-9-4 20-7z" />
            </svg>
          </div>
          <div>
            <b className="block font-heading font-extrabold text-xs sm:text-sm">
              Atur Multi-Payment
            </b>
            <small className="block text-[10px] text-[#81948e] font-normal mt-0.5">
              Gabungkan beberapa sumber
            </small>
          </div>
        </button>
      </div>

      {/* MODE 1: SINGLE SOURCE (Step 2A) */}
      {mode === "single" && (
        <div className="space-y-3 pt-1">
          <div>
            <h2 className="font-heading font-extrabold text-base text-[#022f3a]">
              Pilih Sumber Dana
            </h2>
            <p className="text-xs text-[#718681] mt-0.5">
              Pilih satu sumber eksternal untuk mengisi saldo U-LET.
            </p>
          </div>

          <div className="source-list space-y-2.5">
            {sources.map((source) => {
              const isSelected = singleSource === source.id;
              const isInsufficient = source.balance < requiredAmount;

              return (
                <div
                  key={source.id}
                  onClick={() => setSingleSource(source.id)}
                  className={`source-row p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isSelected
                      ? "border-[#8bcf78] bg-[#fbfff9] shadow-xs ring-1 ring-[#8bcf78]"
                      : "border-[#e1ebe4] bg-white hover:border-[#c5dfbd] hover:bg-[#fafdf9]"
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ProviderLogo id={source.id} name={source.name} size="md" />
                    <div className="source-info min-w-0">
                      <b className="block text-xs sm:text-sm font-bold text-[#173e44] truncate">
                        {source.name}
                      </b>
                      <small className="block text-[10px] text-[#80928e]">
                        {source.account}
                      </small>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <strong
                        className={`block font-heading text-xs sm:text-sm font-extrabold ${
                          isInsufficient ? "text-[#d84b4b]" : "text-[#1c6d3b]"
                        }`}
                      >
                        Rp{source.balance.toLocaleString("id-ID")}
                      </strong>
                      {isInsufficient && (
                        <small className="text-[9px] text-[#d84b4b] block">
                          Saldo tidak cukup
                        </small>
                      )}
                    </div>

                    <div
                      className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${
                        isSelected
                          ? "border-[#009339] bg-[#009339]"
                          : "border-[#b9cbc0] bg-white"
                      }`}
                    >
                      {isSelected && (
                        <svg className="w-3 h-3 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <path d="M20 6 9 17l-5-5" />
                        </svg>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* MODE 2: MULTI-PAYMENT (Step 2B) */}
      {mode === "multi" && (
        <div className="space-y-3.5 pt-1">
          {/* Banner Required Amount & Bagi Rata Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#009339] text-white shadow-sm">
            <div>
              <small className="text-[10px] tracking-wider uppercase font-bold text-[#d4f6bd]">
                NOMINAL TOP UP
              </small>
              <strong className="block font-heading font-extrabold text-xl text-white">
                {formattedRequired}
              </strong>
            </div>

            <button
              type="button"
              onClick={handleSplitEvenly}
              className="py-2 px-4 rounded-xl bg-white text-[#009339] hover:bg-[#edf8eb] text-xs font-extrabold shadow-sm transition-all cursor-pointer self-start sm:self-auto"
            >
              Bagi Rata
            </button>
          </div>

          {/* List Sources with Checkbox, Allocation Input & Running Balance */}
          <div className="source-list space-y-2.5">
            {sources.map((source) => {
              const isChecked = !!selectedSources[source.id];
              const allocVal = Number(allocations[source.id]) || 0;
              const runningBalance = source.balance - (isChecked ? allocVal : 0);
              const isNegative = isChecked && runningBalance < 0;

              return (
                <div
                  key={source.id}
                  className={`p-3.5 rounded-2xl border transition-all ${
                    isChecked
                      ? isNegative
                        ? "border-[#f1b4b4] bg-[#fffbfb]"
                        : "border-[#8bcf78] bg-[#fbfff9]"
                      : "border-[#e1ebe4] bg-white opacity-70"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <ProviderLogo id={source.id} name={source.name} size="md" />
                      <div className="min-w-0">
                        <b className="block text-xs sm:text-sm font-bold text-[#173e44] truncate">
                          {source.name}
                        </b>
                        <small className="block text-[10px] text-[#80928e]">
                          Saldo asli: Rp{source.balance.toLocaleString("id-ID")}
                        </small>
                      </div>
                    </div>

                    <div className="flex items-center gap-2.5 flex-shrink-0">
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#67807d]">
                          Rp
                        </span>
                        <input
                          type="text"
                          inputMode="numeric"
                          disabled={!isChecked}
                          value={allocVal ? allocVal.toLocaleString("id-ID") : ""}
                          onChange={(e) =>
                            handleAllocationChange(source.id, e.target.value)
                          }
                          placeholder="0"
                          className="w-28 sm:w-32 h-9 pl-7 pr-2.5 rounded-lg border border-[#dce8df] text-right font-bold text-xs text-[#183e43] outline-none focus:border-[#72c75a] disabled:bg-[#f5f7f5] disabled:text-[#aab5b0]"
                        />
                      </div>

                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => handleToggleMultiSource(source.id)}
                        className="w-5 h-5 rounded-md border-2 border-[#b9cbc0] text-[#009339] focus:ring-0 accent-[#009339] cursor-pointer"
                      />
                    </div>
                  </div>

                  {/* Saldo Berjalan (WF 10) */}
                  <div className="mt-2 pt-2 border-t border-[#edf2ee] flex items-center justify-between text-[11px]">
                    <span className="text-[#80928e]">Saldo berjalan:</span>
                    <strong
                      className={`font-heading font-extrabold ${
                        isNegative ? "text-[#d84b4b]" : "text-[#27864d]"
                      }`}
                    >
                      Rp{runningBalance.toLocaleString("id-ID")}
                    </strong>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 3 Summary Boxes (WF 10) */}
          <div className="funding-summary grid grid-cols-3 gap-2 pt-1">
            <div className="sum-box p-3 rounded-xl bg-white border border-[#e3ece5] text-center">
              <small className="text-[10px] text-[#80918d] block">
                Total alokasi
              </small>
              <b className="font-heading font-extrabold text-xs sm:text-sm text-[#022f3a] mt-0.5 block">
                Rp{totalAllocated.toLocaleString("id-ID")}
              </b>
            </div>

            <div className="sum-box p-3 rounded-xl bg-white border border-[#e3ece5] text-center">
              <small className="text-[10px] text-[#80918d] block">
                Dibutuhkan
              </small>
              <b className="font-heading font-extrabold text-xs sm:text-sm text-[#022f3a] mt-0.5 block">
                {formattedRequired}
              </b>
            </div>

            <div
              className={`sum-box p-3 rounded-xl border text-center ${
                isMultiValid
                  ? "bg-[#f1faed] border-[#b9e5aa] text-[#27864d]"
                  : remaining > 0
                  ? "bg-[#fffaf5] border-[#fde1c8] text-[#c5793b]"
                  : "bg-[#fff5f5] border-[#fbc9c9] text-[#c54c4c]"
              }`}
            >
              <small className="text-[10px] block opacity-80">
                {remaining === 0 ? "Status" : "Sisa / Kelebihan"}
              </small>
              <b className="font-heading font-extrabold text-xs sm:text-sm mt-0.5 block">
                {remaining === 0
                  ? "Sesuai"
                  : remaining > 0
                  ? `Kurang Rp${remaining.toLocaleString("id-ID")}`
                  : `Lebih Rp${Math.abs(remaining).toLocaleString("id-ID")}`}
              </b>
            </div>
          </div>

          {/* Allocation Alert Message */}
          <p
            className={`alloc-alert text-[11px] leading-relaxed p-2.5 rounded-xl border text-center font-bold ${
              statusMsg.isError
                ? "bg-[#fff5f5] text-[#c44f4f] border-[#fcd2d2]"
                : isMultiValid
                ? "bg-[#f2faee] text-[#267f40] border-[#caeec4]"
                : "bg-[#f7faf6] text-[#637b76] border-[#e5eee3]"
            }`}
          >
            {statusMsg.text}
          </p>
        </div>
      )}

      {/* Footer Actions */}
      <div className="panel-footer pt-4 border-t border-[#edf2ee] flex items-center justify-between gap-3 mt-6">
        <button
          type="button"
          onClick={onBack}
          className="btn btn-outline min-h-[44px] px-5 rounded-xl border border-[#d7e4dc] bg-white text-xs font-bold text-[#59716c] hover:bg-[#f7fbf6] transition-all cursor-pointer"
        >
          Kembali
        </button>
        <button
          type="button"
          disabled={!canProceed}
          onClick={onProceed}
          className="btn btn-primary min-h-[44px] px-6 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#163d28] text-xs font-bold shadow-md shadow-[#7ed957]/20 flex items-center gap-2 transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>Lanjutkan</span>
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <path d="M5 12h14M13 6l6 6-6 6" />
          </svg>
        </button>
      </div>
    </div>
  );
};
