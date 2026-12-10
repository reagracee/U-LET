"use client";

import React, { useState, useEffect } from "react";
import { X, Sliders, CheckCircle2, AlertCircle } from "lucide-react";
import { UletLoader } from "@/components/brand";
import { BudgetPeriodType, CategoryAllocationItem, SaveBudgetInput } from "../types";

interface BudgetAturModalProps {
  isOpen: boolean;
  onClose: () => void;
  periode: BudgetPeriodType;
  periodeLabel: string;
  year: number;
  month: number;
  weekNumber?: number;
  initialTotal: number;
  categories: CategoryAllocationItem[];
  onSave: (input: SaveBudgetInput) => Promise<void>;
}

export function BudgetAturModal({
  isOpen,
  onClose,
  periode,
  periodeLabel,
  year,
  month,
  weekNumber,
  initialTotal,
  categories,
  onSave,
}: BudgetAturModalProps) {
  const [totalAnggaran, setTotalAnggaran] = useState<number>(initialTotal ?? 0);
  const [allocations, setAllocations] = useState<Record<string, number>>({});
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sync initial values when opened
  useEffect(() => {
    if (isOpen) {
      setTotalAnggaran(initialTotal ?? 0);
      const initialMap: Record<string, number> = {};
      categories.forEach((c) => {
        initialMap[c.categoryId] = c.nominalAlokasi;
      });
      setAllocations(initialMap);
      setErrorMsg(null);
    }
  }, [isOpen, initialTotal, categories]);

  if (!isOpen) return null;

  // Handle total budget change
  const handleTotalChange = (valStr: string) => {
    const cleaned = valStr.replace(/\D/g, "");
    setTotalAnggaran(cleaned === "" ? 0 : parseInt(cleaned, 10));
  };

  // Handle category allocation change
  const handleCategoryAllocChange = (categoryId: string, valStr: string) => {
    const cleaned = valStr.replace(/\D/g, "");
    const num = cleaned === "" ? 0 : parseInt(cleaned, 10);
    setAllocations((prev) => ({
      ...prev,
      [categoryId]: num,
    }));
  };

  // Sum of all category allocations
  const totalAllocated = Object.values(allocations).reduce(
    (sum, val) => sum + (val || 0),
    0
  );

  const selisih = totalAnggaran - totalAllocated;
  const isValid = totalAnggaran > 0 && selisih === 0;

  const handleSubmit = async () => {
    if (!isValid || isLoading) return;
    setIsLoading(true);
    setErrorMsg(null);
    try {
      const payload: SaveBudgetInput = {
        periode,
        year,
        month,
        weekNumber: periode === "WEEKLY" ? weekNumber || 1 : undefined,
        totalAnggaran,
        allocations: categories.map((c) => ({
          categoryId: c.categoryId,
          namaKategori: c.namaKategori,
          nominalAlokasi: allocations[c.categoryId] || 0,
        })),
      };

      await onSave(payload);
      onClose();
    } catch (err: any) {
      setErrorMsg(err.message || "Gagal menyimpan rencana anggaran.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#011d23]/50 p-3 sm:p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col rounded-3xl border border-white/80 bg-white p-5 shadow-2xl shadow-[#022f3a]/30 sm:p-7">
        {/* Header Modal */}
        <div className="flex items-start justify-between border-b border-[#e5eee7] pb-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-[#009339]">
              <Sliders className="h-3.5 w-3.5" />
              <span>PENGELOLAAN ANGGARAN</span>
            </div>
            <h2 className="mt-1 font-heading text-xl font-bold text-[#022f3a]">
              Atur Budget
            </h2>
            <p className="text-xs text-[#71858a]">
              Sesuaikan batas pengeluaran untuk setiap kategori.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-xl bg-[#f2f7f1] text-[#42676c] transition hover:bg-[#e4efe2] active:scale-95"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="mt-4 flex-1 space-y-5 overflow-y-auto pr-1">
          {/* Top Two Columns: Periode & Total Anggaran */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#dfeae2] bg-[#f9fbf8] p-3.5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#71858a]">
                Periode Anggaran
              </label>
              <div className="mt-1 font-heading text-sm font-extrabold text-[#022f3a]">
                {periodeLabel}
              </div>
              <p className="mt-1 text-[10px] text-[#81928d]">
                Mengikuti periode yang sedang ditampilkan.
              </p>
            </div>

            <div className="rounded-2xl border border-[#dfeae2] bg-white p-3.5 focus-within:border-[#7ed957] focus-within:ring-2 focus-within:ring-[#7ed957]/20">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#71858a]">
                Total Anggaran
              </label>
              <div className="relative mt-1">
                <span className="absolute top-1.5 left-0 text-sm font-bold text-[#71858a]">
                  Rp
                </span>
                <input
                  type="text"
                  value={
                    totalAnggaran > 0 ? totalAnggaran.toLocaleString("id-ID") : ""
                  }
                  onChange={(e) => handleTotalChange(e.target.value)}
                  placeholder="0"
                  className="w-full pl-7 text-right font-heading text-base font-extrabold text-[#022f3a] focus:outline-none"
                />
              </div>
              <p className="mt-1 text-[10px] text-[#81928d]">
                Masukkan total pagu anggaran keseluruhan.
              </p>
            </div>
          </div>

          {/* Alokasi per Kategori */}
          <div>
            <div className="mb-2">
              <h4 className="text-xs font-bold text-[#022f3a]">
                Alokasi per Kategori
              </h4>
              <p className="text-[11px] text-[#71858a]">
                Jumlah seluruh alokasi harus sama dengan total anggaran.
              </p>
            </div>

            <div className="space-y-2 rounded-2xl border border-[#dfeae2] bg-[#fbfdfa] p-3 sm:p-4">
              {categories.map((cat) => {
                const allocVal = allocations[cat.categoryId] || 0;

                return (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#e5eee7] bg-white px-3 py-2 text-xs shadow-2xs"
                  >
                    <span className="font-bold text-[#022f3a]">
                      {cat.namaKategori}
                    </span>

                    <div className="relative">
                      <span className="absolute top-1.5 left-2 text-[10px] font-bold text-[#71858a]">
                        Rp
                      </span>
                      <input
                        type="text"
                        value={
                          allocVal > 0 ? allocVal.toLocaleString("id-ID") : ""
                        }
                        onChange={(e) =>
                          handleCategoryAllocChange(
                            cat.categoryId,
                            e.target.value
                          )
                        }
                        placeholder="0"
                        className="w-32 rounded-lg border border-[#dce8e0] py-1 pr-2 pl-7 text-right font-bold text-[#022f3a] focus:border-[#7ed957] focus:ring-2 focus:ring-[#7ed957]/30 focus:outline-none"
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ringkasan Validasi Alokasi */}
          <div className="rounded-2xl border border-[#dfeae2] bg-[#f8faf7] p-4 text-xs">
            <div className="flex items-center justify-between font-bold text-[#022f3a]">
              <span>Total Alokasi Kategori:</span>
              <span className="text-sm font-extrabold">
                Rp{totalAllocated.toLocaleString("id-ID")}{" "}
                <span className="font-normal text-[#71858a]">
                  / Rp{totalAnggaran.toLocaleString("id-ID")}
                </span>
              </span>
            </div>

            {/* Validation Feedback */}
            <div className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold">
              {selisih === 0 ? (
                <div className="flex items-center gap-1.5 text-[#009339]">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Anggaran pas dan siap disimpan.</span>
                </div>
              ) : selisih > 0 ? (
                <div className="flex items-center gap-1.5 text-[#946800]">
                  <AlertCircle className="h-4 w-4" />
                  <span>
                    Alokasi belum terbagi: Rp{selisih.toLocaleString("id-ID")}
                  </span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 text-[#e75d58]">
                  <AlertCircle className="h-4 w-4" />
                  <span>
                    Alokasi melebihi total anggaran sebesar Rp
                    {Math.abs(selisih).toLocaleString("id-ID")}
                  </span>
                </div>
              )}
            </div>
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-[#fff0ef] p-3 text-xs font-semibold text-[#b5423d]">
              {errorMsg}
            </div>
          )}
        </div>

        {/* Footer Modal CTA */}
        <div className="mt-4 flex gap-3 border-t border-[#e5eee7] pt-4">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 rounded-xl border border-[#dce8e2] bg-white py-2.5 text-xs font-bold text-[#31565c] transition hover:bg-[#edf5e8] active:scale-95"
          >
            Batal
          </button>

          <button
            type="button"
            disabled={!isValid || isLoading}
            onClick={handleSubmit}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#7ed957] py-2.5 text-xs font-extrabold text-[#063c43] shadow-md shadow-[#7ed957]/30 transition hover:bg-[#8ee267] active:scale-95 disabled:cursor-not-allowed disabled:bg-[#d8eed3] disabled:text-[#889d84]"
          >
            {isLoading ? (
              <UletLoader
                variant="inline"
                size="sm"
                tone="on-primary"
                label="Menyimpan..."
              />
            ) : (
              <span>Simpan Budget</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
