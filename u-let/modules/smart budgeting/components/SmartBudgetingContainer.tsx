"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Sliders, AlertCircle, CheckCircle2 } from "lucide-react";
import { UletLoader } from "@/components/brand";
import { BudgetSidebar } from "./BudgetSidebar";
import { BudgetHeader } from "./BudgetHeader";
import { BudgetHeadingSection } from "./BudgetHeadingSection";
import { BudgetTotalHeroCard } from "./BudgetTotalHeroCard";
import { BudgetChartAndInsightGrid } from "./BudgetChartAndInsightGrid";
import { BudgetCategoryDetailList } from "./BudgetCategoryDetailList";
import { BudgetPeriodPopover } from "./BudgetPeriodPopover";
import { BudgetAturModal } from "./BudgetAturModal";
import {
  BudgetHeaderUser,
  BudgetPeriodType,
  SmartBudgetData,
  SaveBudgetInput,
} from "../types";

function getCurrentJakartaYearMonth() {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
  }).formatToParts(new Date());
  return {
    year: Number(parts.find((p) => p.type === "year")?.value || 2026),
    month: Number(parts.find((p) => p.type === "month")?.value || 12),
  };
}

export function SmartBudgetingContainer() {
  const [data, setData] = useState<SmartBudgetData | null>(null);
  const [headerUser, setHeaderUser] = useState<BudgetHeaderUser | null>(null);
  const [periode, setPeriode] = useState<BudgetPeriodType>("MONTHLY");
  const [year, setYear] = useState<number>(2026);
  const [month, setMonth] = useState<number>(12);
  const [weekNumber, setWeekNumber] = useState<number | undefined>(undefined);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedCategoryName, setSelectedCategoryName] = useState<
    string | null
  >(null);

  const [isPeriodPopoverOpen, setIsPeriodPopoverOpen] = useState(false);
  const [isAturModalOpen, setIsAturModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const readClientSession = () => {
    let userId = "";
    let nama = "";
    let statusKyc = false;
    let avatar: string | null = null;

    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("u_let_user");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed.id) userId = parsed.id;
          if (parsed.nama) nama = parsed.nama;
          statusKyc = Boolean(parsed.status_kyc);
        }
        avatar = localStorage.getItem("u_let_avatar");
      } catch {}
    }

    return { userId, nama, statusKyc, avatar };
  };

  const fetchBudgetData = useCallback(
    async (
      p: BudgetPeriodType,
      y: number,
      m: number,
      w?: number,
      autoLatest = false
    ) => {
      try {
        const session = readClientSession();
        const params = new URLSearchParams({
          periode: p,
          year: y.toString(),
          month: m.toString(),
        });
        if (w) params.set("weekNumber", w.toString());
        if (session.userId) params.set("userId", session.userId);
        if (autoLatest) params.set("autoLatest", "1");

        const res = await fetch(`/api/budget?${params.toString()}`);
        const json = await res.json();
        if (json.success && json.data) {
          const loaded: SmartBudgetData = json.data;
          setLoadError(null);
          setData(loaded);
          setPeriode(loaded.periode);
          setYear(loaded.year);
          setMonth(loaded.month);
          setWeekNumber(loaded.weekNumber);

          if (loaded.user) {
            setHeaderUser({
              ...loaded.user,
              urlFotoProfil:
                loaded.user.urlFotoProfil || session.avatar || null,
            });
          } else if (session.nama) {
            setHeaderUser((prev) => ({
              id: session.userId || prev?.id || "",
              nama: session.nama,
              statusKyc: session.statusKyc,
              urlFotoProfil: prev?.urlFotoProfil || session.avatar,
            }));
          }
        } else {
          setLoadError(json.error || "Gagal memuat data Smart Budgeting.");
        }
      } catch (err) {
        console.error("Gagal mengambil data anggaran:", err);
        setLoadError("Terjadi kendala jaringan saat memuat Smart Budgeting.");
      }
    },
    []
  );

  useEffect(() => {
    const nowYm = getCurrentJakartaYearMonth();
    let initYear = nowYm.year;
    let initMonth = nowYm.month;

    if (typeof window !== "undefined") {
      const sp = new URLSearchParams(window.location.search);
      const qYear = parseInt(sp.get("year") || "", 10);
      const qMonth = parseInt(sp.get("month") || "", 10);
      if (!Number.isNaN(qYear) && !Number.isNaN(qMonth)) {
        initYear = qYear;
        initMonth = qMonth;
      }
    }

    const timer = setTimeout(() => {
      void fetchBudgetData("MONTHLY", initYear, initMonth, undefined, false);
    }, 0);
    return () => clearTimeout(timer);
  }, [fetchBudgetData]);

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
    fetchBudgetData(newPeriode, newYear, newMonth, newWeek, false);
  };

  const handleSaveBudget = async (input: SaveBudgetInput) => {
    const session = readClientSession();
    const userId = headerUser?.id || session.userId || undefined;
    const query = userId ? `?userId=${encodeURIComponent(userId)}` : "";

    const res = await fetch(`/api/budget${query}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...input,
        userId,
      }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      throw new Error(json.error || "Gagal menyimpan perubahan anggaran.");
    }

    const updated: SmartBudgetData = json.data;
    setData(updated);
    if (updated.user) {
      setHeaderUser({
        ...updated.user,
        urlFotoProfil: updated.user.urlFotoProfil || session.avatar || null,
      });
    }
    setToastMessage("Rencana anggaran berhasil diperbarui!");
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSelectCategory = (categoryName: string) => {
    if (selectedCategoryName === categoryName) {
      setSelectedCategoryName(null);
    } else {
      setSelectedCategoryName(categoryName);
      const el = document.getElementById(
        `cat-row-${categoryName.replace(/\s+/g, "-")}`
      );
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    }
  };

  if (!data) {
    if (loadError) {
      return (
        <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-[#eff6ed] px-4 text-center">
          <p className="text-xs font-bold text-[#9b342f]">{loadError}</p>
          <button
            type="button"
            onClick={() =>
              void fetchBudgetData(periode, year, month, weekNumber, false)
            }
            className="rounded-xl bg-[#7ed957] px-4 py-2 text-xs font-extrabold text-[#022f3a] cursor-pointer"
          >
            Muat Ulang
          </button>
        </div>
      );
    }
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#eff6ed] p-4">
        <UletLoader size="lg" label="Memuat data Smart Budgeting U-LET..." />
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
          user={headerUser || data.user}
          onSelectNotification={(item) => {
            if (item.source === "BUDGET" && item.categoryName) {
              handleSelectCategory(item.categoryName);
              return true;
            }
          }}
        />

        {/* CONTENT (SCROLLABLE) */}
        <main className="mx-auto max-w-5xl space-y-6 px-4 py-6 pb-28 sm:px-6 lg:px-8">
          {/* HEADING SECTION & PERIOD CONTROL */}
          <div className="relative">
            <BudgetHeadingSection
              periodeLabel={data.periodeLabel}
              onOpenPeriodPopover={() =>
                setIsPeriodPopoverOpen((prev) => !prev)
              }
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

          {/* SECTION 2: GRAFIK PENGELUARAN SVG & SMART INSIGHT */}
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

        {/* STICKY TRANSPARENT FOOTER AKSI: ATUR BUDGET CTA */}
        <footer className="fixed right-0 bottom-0 left-0 z-20 flex flex-col items-center justify-center bg-gradient-to-t from-[#eff6ed] via-[#eff6ed]/90 to-transparent p-4 pt-6 md:left-[238px]">
          {!data.hasData && (
            <div className="mb-2 flex items-center gap-1.5 rounded-full border border-[#d6ebd2] bg-[#edf8e9] px-3.5 py-1 text-[11px] font-bold text-[#1f793b] shadow-xs">
              <AlertCircle className="h-3.5 w-3.5" />
              <span>Data untuk periode ini belum tersedia.</span>
            </div>
          )}

          <div className="w-full max-w-5xl px-2">
            <button
              type="button"
              onClick={() => setIsAturModalOpen(true)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#7ed957] py-3.5 text-sm font-black text-[#063c43] shadow-lg shadow-[#7ed957]/30 transition hover:bg-[#8ee267] active:scale-[0.99]"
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
          periode={periode}
          periodeLabel={data.periodeLabel}
          year={year}
          month={month}
          weekNumber={weekNumber}
          initialTotal={data.totalAnggaran}
          categories={data.categories}
          onSave={handleSaveBudget}
        />

        {/* FLOATING TOAST */}
        {toastMessage && (
          <div className="fixed bottom-20 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2 rounded-2xl bg-[#063c43] px-5 py-3 text-xs font-bold text-[#d8ffbd] shadow-2xl">
            <CheckCircle2 className="h-4 w-4 text-[#7ed957]" />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    </div>
  );
}
