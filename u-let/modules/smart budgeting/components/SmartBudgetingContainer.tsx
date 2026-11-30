"use client";

import React, { useState, useEffect } from "react";
import { Sliders, AlertCircle, CheckCircle2 } from "lucide-react";
import { BudgetSidebar } from "./BudgetSidebar";
import { BudgetHeader } from "./BudgetHeader";
import { BudgetHeadingSection } from "./BudgetHeadingSection";
import { BudgetTotalHeroCard } from "./BudgetTotalHeroCard";
import { BudgetChartAndInsightGrid } from "./BudgetChartAndInsightGrid";
import { BudgetCategoryDetailList } from "./BudgetCategoryDetailList";
import { BudgetPeriodPopover } from "./BudgetPeriodPopover";
import { BudgetNotificationPopover } from "./BudgetNotificationPopover";
import { BudgetAturModal } from "./BudgetAturModal";
import {
  BudgetPeriodType,
  SmartBudgetData,
  SaveBudgetInput,
} from "../types";

export function SmartBudgetingContainer() {
  const [data, setData] = useState<SmartBudgetData | null>(null);
  const [periode, setPeriode] = useState<BudgetPeriodType>("MONTHLY");
  const [year, setYear] = useState<number>(2026);
  const [month, setMonth] = useState<number>(11);
  const [weekNumber, setWeekNumber] = useState<number | undefined>(undefined);

  const [selectedCategoryName, setSelectedCategoryName] = useState<
    string | null
  >(null);

  const [isPeriodPopoverOpen, setIsPeriodPopoverOpen] = useState(false);
  const [isNotificationPopoverOpen, setIsNotificationPopoverOpen] =
    useState(false);
  const [isAturModalOpen, setIsAturModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch budget data
  const fetchBudgetData = async (
    p: BudgetPeriodType = periode,
    y: number = year,
    m: number = month,
    w?: number
  ) => {
    try {
      setIsLoading(true);
      const params = new URLSearchParams({
        periode: p,
        year: y.toString(),
        month: m.toString(),
      });
      if (w) params.set("weekNumber", w.toString());

      const res = await fetch(`/api/budget?${params.toString()}`);
      const json = await res.json();
      if (json.success) {
        setData(json.data);
      }
    } catch (err) {
      console.error("Gagal mengambil data anggaran:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBudgetData(periode, year, month, weekNumber);
  }, []);

  const handleApplyPeriod = (
    newPeriode: BudgetPeriodType,
    newYear: number,
    newMonth: number,
    newWeek?: number
  ) => {
    setPeriode(newPeriode);
    setYear(newYear);
    setMonth(newMonth);
    setWeekNumber(newWeek);
    setSelectedCategoryName(null);
    fetchBudgetData(newPeriode, newYear, newMonth, newWeek);
  };

  const handleSaveBudget = async (input: SaveBudgetInput) => {
    const res = await fetch("/api/budget", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Gagal menyimpan perubahan anggaran.");
    }

    setData(json.data);
    setToastMessage("Rencana anggaran berhasil diperbarui!");
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSelectCategory = (categoryName: string) => {
    if (selectedCategoryName === categoryName) {
      setSelectedCategoryName(null);
    } else {
      setSelectedCategoryName(categoryName);
      // Smooth scroll to category row
      const el = document.getElementById(
        `cat-row-${categoryName.replace(/\s+/g, "-")}`
      );
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  };

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#eff6ed] text-xs font-bold text-[#022f3a]">
        Memuat data Smart Budgeting U-LET...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#eff6ed] text-[#022f3a]">
      {/* SIDEBAR U-LET (Desktop) */}
      <BudgetSidebar />

      {/* MAIN WORK AREA */}
      <div className="min-h-screen md:ml-[238px]">
        {/* HEADER */}
        <BudgetHeader
          notificationCount={data.notifications.length}
          onToggleNotification={() =>
            setIsNotificationPopoverOpen((prev) => !prev)
          }
        />

        {/* NOTIFICATION POPOVER */}
        <BudgetNotificationPopover
          isOpen={isNotificationPopoverOpen}
          onClose={() => setIsNotificationPopoverOpen(false)}
          notifications={data.notifications}
          onSelectCategory={handleSelectCategory}
        />

        {/* CONTENT (SCROLLABLE) */}
        <main className="mx-auto max-w-5xl px-4 py-6 sm:px-6 lg:px-8 space-y-6 pb-28">
          {/* HEADING SECTION & PERIOD CONTROL */}
          <div className="relative">
            <BudgetHeadingSection
              periodeLabel={data.periodeLabel}
              onOpenPeriodPopover={() => setIsPeriodPopoverOpen((prev) => !prev)}
              isPeriodPopoverOpen={isPeriodPopoverOpen}
            />

            {/* PERIOD SELECTION POPOVER */}
            <BudgetPeriodPopover
              isOpen={isPeriodPopoverOpen}
              onClose={() => setIsPeriodPopoverOpen(false)}
              currentPeriode={periode}
              currentYear={year}
              currentMonth={month}
              currentWeek={weekNumber}
              onApplyPeriod={handleApplyPeriod}
            />
          </div>

          {/* SECTION 1: TOTAL ANGGARAN (HERO CARD) */}
          <BudgetTotalHeroCard
            totalAnggaran={data.totalAnggaran}
            totalTerpakai={data.totalTerpakai}
            sisaAnggaran={data.sisaAnggaran}
            persentaseSisa={data.persentaseSisa}
            persentaseTerpakai={data.persentaseTerpakai}
            isOverBudget={data.isOverBudget}
          />

          {/* SECTION 2: GRAFIK PENGELUARAN & SMART INSIGHT */}
          <BudgetChartAndInsightGrid
            categories={data.categories}
            insight={data.insight}
            selectedCategoryName={selectedCategoryName}
            onSelectCategory={handleSelectCategory}
          />

          {/* SECTION 3: RINCIAN ANGGARAN (1-COLUMN LIST) */}
          <BudgetCategoryDetailList
            categories={data.categories}
            periodeLabel={data.periodeLabel}
            selectedCategoryName={selectedCategoryName}
            onSelectCategory={handleSelectCategory}
          />
        </main>

        {/* FOOTER AKSI: STICKY ATUR BUDGET CTA */}
        <footer className="fixed bottom-0 right-0 left-0 z-20 flex flex-col items-center justify-center p-4 backdrop-blur-md bg-white/70 md:left-[238px]">
          {/* Past period without data notification notice */}
          {data.isPastPeriod && (
            <div className="mb-2 flex items-center gap-1.5 rounded-full bg-[#edf8e9] px-3 py-1 text-[11px] font-bold text-[#1f793b] shadow-xs">
              <AlertCircle className="h-3.5 w-3.5" />
              <span>Data untuk periode ini belum tersedia.</span>
            </div>
          )}

          <div className="w-full max-w-5xl px-2">
            <button
              type="button"
              disabled={data.isPastPeriod}
              onClick={() => setIsAturModalOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#7ed957] py-3.5 text-sm font-black text-[#063c43] shadow-lg shadow-[#7ed957]/30 transition hover:bg-[#8ee267] active:scale-98 disabled:cursor-not-allowed disabled:bg-[#d8eed3] disabled:text-[#889d84]"
            >
              <Sliders className="h-4 w-4" />
              <span>Atur Budget</span>
            </button>
          </div>
        </footer>

        {/* MODAL: ATUR BUDGET */}
        <BudgetAturModal
          isOpen={isAturModalOpen}
          onClose={() => setIsAturModalOpen(false)}
          periodeLabel={data.periodeLabel}
          year={year}
          month={month}
          weekNumber={weekNumber}
          initialTotal={data.totalAnggaran}
          categories={data.categories}
          onSave={handleSaveBudget}
        />

        {/* FLOATING TOAST NOTIFICATION */}
        {toastMessage && (
          <div className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl bg-[#063c43] px-5 py-3 text-xs font-bold text-[#d8ffbd] shadow-2xl animate-in fade-in slide-in-from-bottom-4 duration-200">
            <CheckCircle2 className="h-4 w-4 text-[#7ed957]" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}
