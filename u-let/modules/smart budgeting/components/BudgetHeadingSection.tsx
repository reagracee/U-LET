"use client";

import React from "react";
import { Calendar, ChevronDown, Sparkles } from "lucide-react";

interface BudgetHeadingSectionProps {
  periodeLabel: string;
  onOpenPeriodPopover: () => void;
  isPeriodPopoverOpen: boolean;
}

export function BudgetHeadingSection({
  periodeLabel,
  onOpenPeriodPopover,
  isPeriodPopoverOpen,
}: BudgetHeadingSectionProps) {
  return (
    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <div className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-widest text-[#009339]">
          <Sparkles className="h-3 w-3" />
          <span>MONEY HABITS · FINANCIAL WELLNESS</span>
        </div>
        <h1 className="mt-1 font-heading text-2xl font-black text-[#022f3a] sm:text-3xl">
          Smart Budgeting
        </h1>
        <p className="mt-1 text-xs text-[#62777b] sm:text-sm">
          Kenali pola pengeluaran dan jaga anggaran tetap sesuai rencana.
        </p>
      </div>

      {/* Trigger Periode Popover */}
      <div className="relative self-start sm:self-auto">
        <button
          type="button"
          onClick={onOpenPeriodPopover}
          className={`flex items-center gap-3 rounded-2xl border bg-white px-4 py-2.5 shadow-xs transition hover:border-[#8ccc79] hover:bg-[#fbfdfa] active:scale-95 ${
            isPeriodPopoverOpen
              ? "border-[#009339] ring-2 ring-[#7ed957]/30"
              : "border-[#dce8e2]"
          }`}
        >
          <div className="grid h-8 w-8 place-items-center rounded-xl bg-[#edf8e9] text-[#009339]">
            <Calendar className="h-4 w-4" />
          </div>
          <div className="text-left">
            <span className="block text-[9px] font-bold uppercase tracking-wider text-[#71858a]">
              Periode
            </span>
            <span className="block text-xs font-extrabold text-[#022f3a]">
              {periodeLabel}
            </span>
          </div>
          <ChevronDown
            className={`h-4 w-4 text-[#71858a] transition-transform ${
              isPeriodPopoverOpen ? "rotate-180" : ""
            }`}
          />
        </button>
      </div>
    </div>
  );
}
