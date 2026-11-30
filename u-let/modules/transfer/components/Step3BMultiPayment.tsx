"use client";

import React from "react";
import { BrandIcon } from "@/components/brand";
import { MultiAllocationItem } from "../types";

interface Step3BMultiPaymentProps {
  requiredAmount: number;
  allocations: MultiAllocationItem[];
  setAllocations: React.Dispatch<React.SetStateAction<MultiAllocationItem[]>>;
  onBack: () => void;
  onProceed: () => void;
  showToast: (msg: string) => void;
}

export const Step3BMultiPayment: React.FC<Step3BMultiPaymentProps> = ({
  requiredAmount,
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

  // Total saat ini dari sumber yang dicentang
  const totalAllocated = allocations
    .filter((a) => a.selected)
    .reduce((sum, a) => sum + (a.allocatedAmount || 0), 0);

  const difference = requiredAmount - totalAllocated;
  const isBalanced = difference === 0 && totalAllocated > 0;

  // Cek apakah ada saldo berjalan negatif
  const hasNegativeBalance = allocations.some(
    (a) => a.selected && a.availableBalance - a.allocatedAmount < 0
  );

  // Cek apakah semua yang dicentang alokasinya > 0
  const allSelectedPositive =
    allocations.filter((a) => a.selected).length > 0 &&
    allocations.filter((a) => a.selected).every((a) => a.allocatedAmount > 0);

  const canProceed = isBalanced && !hasNegativeBalance && allSelectedPositive;

  // Handle toggle centang sumber
  const handleToggleSource = (sourceId: string) => {
    setAllocations((prev) =>
      prev.map((item) => {
        if (item.sourceId === sourceId) {
          const nextSelected = !item.selected;
          return {
            ...item,
            selected: nextSelected,
            allocatedAmount: nextSelected ? item.allocatedAmount : 0,
          };
        }
        return item;
      })
    );
  };

  // Handle edit nominal alokasi manual
  const handleAmountChange = (sourceId: string, valStr: string) => {
    const val = parseInt(valStr.replace(/\D/g, "") || "0", 10);
    setAllocations((prev) =>
      prev.map((item) => {
        if (item.sourceId === sourceId) {
          return {
            ...item,
            selected: true,
            allocatedAmount: val,
          };
        }
        return item;
      })
    );
  };

  // Tombol "Bagi Rata" (WF 9 Step 3B)
  const handleSplitEvenly = () => {
    const selectedItems = allocations.filter((a) => a.selected);
    if (selectedItems.length === 0) {
      showToast("Pilih minimal satu sumber dana terlebih dahulu.");
      return;
    }

    const count = selectedItems.length;
    const share = Math.floor(requiredAmount / count);
    const remainder = requiredAmount % count;

    // Cek apakah ada yang saldo tidak cukup
    const anyInsufficient = selectedItems.some((a, idx) => {
      const needed = share + (idx === 0 ? remainder : 0);
      return a.availableBalance < needed;
    });

    if (anyInsufficient) {
      showToast("Pembagian rata gagal karena ada saldo sumber dana yang tidak mencukupi.");
      return;
    }

    setAllocations((prev) =>
      prev.map((item) => {
        if (!item.selected) return { ...item, allocatedAmount: 0 };
        const index = selectedItems.findIndex((s) => s.sourceId === item.sourceId);
        const allocated = share + (index === 0 ? remainder : 0);
        return {
          ...item,
          allocatedAmount: allocated,
        };
      })
    );

    showToast("Nominal berhasil dibagi rata ke sumber terpilih.");
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* In-flow Back Button */}
      <button
        type="button"
        onClick={onBack}
        className="page-back inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#dce9df] bg-[#f3f8f1] hover:bg-[#eaf5e5] text-xs font-bold text-[#276445] transition-all cursor-pointer mb-2"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="m15 18-6-6 6-6" />
        </svg>
        <span>Detail Transfer</span>
      </button>

      {/* Banner Nominal Dibutuhkan (WF 9) */}
      <div className="required-amount w-full rounded-2xl bg-[#009339] text-white p-4 text-center shadow-[0_7px_17px_rgba(0,147,57,0.13)]">
        <small className="block text-[10px] tracking-widest text-[#e6f7eb] uppercase font-bold">
          NOMINAL TRANSFER
        </small>
        <strong className="block font-heading font-extrabold text-2xl sm:text-3xl text-white mt-1">
          {formattedRequired}
        </strong>
      </div>

      <div className="flex items-center justify-between my-2">
        <div>
          <h2 className="font-heading font-extrabold text-base text-[#022f3a]">Atur Multi-Payment</h2>
          <p className="text-xs text-[#718681]">
            Gabungkan beberapa sumber dana untuk memenuhi total transfer.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSplitEvenly}
          className="px-3 py-1.5 rounded-xl border border-[#cfe4c9] bg-[#f3faef] hover:bg-[#e8f7e1] text-[#367b39] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
        >
          <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 12h16M12 4v16" />
          </svg>
          <span>Bagi Rata</span>
        </button>
      </div>

      {/* Daftar Kartu Sumber Dana Multi-Payment */}
      <div className="source-list space-y-3">
        {allocations.map((item) => {
          const remaining = item.availableBalance - item.allocatedAmount;
          const isNegative = remaining < 0;

          const formattedAvailable = new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
          }).format(item.availableBalance);

          const formattedRemaining = new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            maximumFractionDigits: 0,
          }).format(remaining);

          return (
            <div
              key={item.sourceId}
              className={`p-3.5 rounded-2xl border transition-all ${
                item.selected
                  ? "border-[#8bcf78] bg-[#fbfff9] shadow-sm"
                  : "border-[#e1ebe4] bg-white hover:border-[#cfe4cb]"
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <input
                    type="checkbox"
                    checked={item.selected}
                    onChange={() => handleToggleSource(item.sourceId)}
                    className="w-4 h-4 rounded text-[#009339] focus:ring-[#7ed957] accent-[#009339] cursor-pointer"
                  />
                  <div className="w-9 h-9 rounded-xl bg-[#eff8ea] text-[#1c783c] font-black font-heading text-xs flex items-center justify-center overflow-hidden p-1 shadow-2xs">
                    {item.sourceId === "ulet" ? (
                      <BrandIcon size={26} className="w-full h-full object-contain" />
                    ) : (
                      item.sourceName.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <div>
                    <b className="block text-xs font-bold text-[#022f3a]">{item.sourceName}</b>
                    <small className="block text-[10px] text-[#80928e]">
                      Saldo: {formattedAvailable}
                    </small>
                  </div>
                </div>

                {/* Input Alokasi */}
                <div className="w-36 sm:w-44">
                  <div className="relative">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-[#718681]">
                      Rp
                    </span>
                    <input
                      type="text"
                      inputMode="numeric"
                      disabled={!item.selected}
                      placeholder="0"
                      value={item.allocatedAmount > 0 ? item.allocatedAmount.toString() : ""}
                      onChange={(e) => handleAmountChange(item.sourceId, e.target.value)}
                      className="w-full h-9 pl-8 pr-2.5 rounded-xl border border-[#d8e5dd] bg-white text-xs font-bold text-right text-[#022f3a] focus:outline-none focus:border-[#7ed957] disabled:bg-[#f6f8f6] disabled:text-[#a0afaa]"
                    />
                  </div>
                </div>
              </div>

              {/* Saldo Berjalan (WF 9) */}
              {item.selected && (
                <div className="flex items-center justify-between pt-2 mt-2 border-t border-[#f0f4f0] text-[10px]">
                  <span className="text-[#82938f]">Sisa saldo berjalan:</span>
                  <strong className={`font-bold ${isNegative ? "text-[#c54c4c]" : "text-[#376c4b]"}`}>
                    {formattedRemaining} {isNegative && "(Saldo tidak cukup!)"}
                  </strong>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Ringkasan Alokasi 3 Kotak (WF 9) */}
      <div className="funding-summary grid grid-cols-3 gap-2.5 pt-2">
        <div className="sum-box p-3 rounded-xl bg-[#f6f9f6] border border-[#e5ece6]">
          <small className="block text-[9px] text-[#80918d] font-medium">Total alokasi</small>
          <b className="block font-heading font-extrabold text-xs text-[#244b50] mt-1">
            {new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(totalAllocated)}
          </b>
        </div>

        <div className="sum-box p-3 rounded-xl bg-[#f6f9f6] border border-[#e5ece6]">
          <small className="block text-[9px] text-[#80918d] font-medium">Nominal transfer</small>
          <b className="block font-heading font-extrabold text-xs text-[#244b50] mt-1">
            {formattedRequired}
          </b>
        </div>

        <div className={`sum-box p-3 rounded-xl border ${isBalanced ? "bg-[#f0f8ec] border-[#cee7c5]" : "bg-[#fff6f5] border-[#f0d3cf]"}`}>
          <small className="block text-[9px] text-[#80918d] font-medium">Selisih alokasi</small>
          <b className={`block font-heading font-extrabold text-xs mt-1 ${isBalanced ? "text-[#27864d]" : "text-[#c54c4c]"}`}>
            {isBalanced
              ? "Rp 0 (Pas)"
              : difference > 0
              ? `Kurang Rp ${difference.toLocaleString("id-ID")}`
              : `Lebih Rp ${Math.abs(difference).toLocaleString("id-ID")}`}
          </b>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="footer-actions grid grid-cols-2 gap-3 pt-4 border-t border-[#edf2ee]">
        <button
          type="button"
          onClick={onBack}
          className="btn btn-outline py-3 px-4 rounded-xl border border-[#d6e7d0] bg-[#edf5e9] text-[#185b3e] text-xs font-bold hover:bg-[#e4efe0] transition-all cursor-pointer"
        >
          Kembali
        </button>
        <button
          type="button"
          disabled={!canProceed}
          onClick={onProceed}
          className={`btn btn-primary py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            !canProceed
              ? "bg-[#dce6dc] text-[#91a396] cursor-not-allowed"
              : "bg-[#7ed957] hover:bg-[#6ecb46] text-[#022f3a] shadow-sm"
          }`}
        >
          Lanjutkan
        </button>
      </div>
    </div>
  );
};
