"use client";

import React from "react";
import { Landmark, Store } from "lucide-react";
import { WithdrawMethodOption } from "../types";
import {
  WITHDRAW_QUICK_AMOUNTS,
  formatWithdrawNumber,
  formatWithdrawRupiah,
} from "../utils/withdraw-helpers";
import { WithdrawBalanceCard } from "./WithdrawBalanceCard";

interface Step2WithdrawAmountProps {
  mainBalance: number;
  method: WithdrawMethodOption;
  amountStr: string;
  onAmountChange: (cleanNumericStr: string) => void;
  onChangeMethod: () => void;
}

export const Step2WithdrawAmount: React.FC<Step2WithdrawAmountProps> = ({
  mainBalance,
  method,
  amountStr,
  onAmountChange,
  onChangeMethod,
}) => {
  const numericAmount = Number(amountStr || 0);
  const totalNeeded = numericAmount + method.adminFee;
  const minAmount = Math.max(
    method.minAmount || 0,
    method.code === "ATM_BANK" ? 50000 : 20000
  );
  const shortcuts = WITHDRAW_QUICK_AMOUNTS.filter(
    (val) => val >= minAmount && val + method.adminFee <= mainBalance
  );

  let errorMsg = "";
  if (amountStr !== "") {
    if (!Number.isSafeInteger(numericAmount) || numericAmount <= 0) {
      errorMsg = "Masukkan nominal penarikan yang valid.";
    } else if (numericAmount < minAmount) {
      errorMsg = `Minimal penarikan untuk ${method.name} adalah ${formatWithdrawRupiah(minAmount)}.`;
    } else if (totalNeeded > mainBalance) {
      errorMsg = "Saldo Utama tidak mencukupi.";
    } else if (numericAmount > method.maxAmount) {
      errorMsg = `Maksimum penarikan ${formatWithdrawRupiah(method.maxAmount)}.`;
    }
  }

  const handleCustomInput = (raw: string) => {
    const clean = raw.replace(/\D/g, "").slice(0, 12);
    onAmountChange(clean ? String(Number(clean)) : "");
  };

  const isAtm = method.code === "ATM_BANK";

  return (
    <div className="max-w-[640px] mx-auto space-y-4 animate-fadeIn">
      <h2 className="font-heading text-[21px] font-bold text-[#022f3a]">
        Detail Penarikan
      </h2>

      <WithdrawBalanceCard balance={mainBalance} />

      {/* Selected Method Pill */}
      <section className="flex items-center gap-3.5 rounded-[18px] border border-[#cfe5cd] bg-[#f4faf2] px-4 py-3.5">
        <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-white border border-[#dbead9] text-[#009339] shrink-0">
          {isAtm ? (
            <Landmark className="w-5 h-5" />
          ) : (
            <Store className="w-5 h-5" />
          )}
        </span>
        <div className="flex-1 min-w-0">
          <small className="block text-[11px] font-semibold text-[#5a796b]">
            Metode Penarikan
          </small>
          <strong className="block font-heading text-[15px] font-bold text-[#022f3a] truncate">
            {method.name}
          </strong>
          <em className="not-italic block text-[11.5px] text-[#647d81]">
            {method.serviceType}
          </em>
        </div>
        <button
          type="button"
          onClick={onChangeMethod}
          className="text-[13px] font-bold text-[#009339] hover:text-[#022f3a] px-2.5 py-1.5 rounded-lg hover:bg-white transition-colors cursor-pointer"
        >
          Ubah
        </button>
      </section>

      {/* Form Nominal */}
      <section className="rounded-[20px] border border-[#dce8de] bg-white p-5 shadow-[0_6px_18px_rgba(2,47,58,0.03)]">
        <label
          htmlFor="withdrawAmountInput"
          className="block text-[13.5px] font-bold text-[#022f3a] mb-2"
        >
          Nominal Withdraw
        </label>

        <div
          className={`flex items-center rounded-[14px] border bg-white px-4 py-3 transition-all ${
            errorMsg
              ? "border-[#dc2626] ring-2 ring-[#dc2626]/15"
              : "border-[#d4e4d7] focus-within:border-[#009339] focus-within:ring-2 focus-within:ring-[#7ed957]/25"
          }`}
        >
          <span className="text-[16px] font-bold text-[#53716b] mr-2 select-none">
            Rp
          </span>
          <input
            id="withdrawAmountInput"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0"
            value={amountStr ? formatWithdrawNumber(numericAmount) : ""}
            onChange={(e) => handleCustomInput(e.target.value)}
            className="w-full bg-transparent text-[20px] font-extrabold text-[#022f3a] placeholder:font-semibold placeholder:text-[#9eb1b5] focus:outline-none"
          />
        </div>

        <p
          aria-live="polite"
          className={`mt-2 text-[12.5px] font-medium ${
            errorMsg ? "text-[#dc2626]" : "text-[#678084]"
          }`}
        >
          {errorMsg ||
            `Minimal penarikan ${method.name}: ${formatWithdrawRupiah(minAmount)}.`}
        </p>

        {/* Quick Amount Chips */}
        {shortcuts.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {shortcuts.map((val) => {
              const selected = numericAmount === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => onAmountChange(String(val))}
                  className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-bold transition-all cursor-pointer ${
                    selected
                      ? "border-[#009339] bg-[#ebf8e6] text-[#009339]"
                      : "border-[#d7e5d9] bg-[#fafdfa] text-[#022f3a] hover:border-[#7ed957]"
                  }`}
                >
                  {formatWithdrawRupiah(val)}
                </button>
              );
            })}
          </div>
        )}

        {/* Saldo Utama Tersedia Strip */}
        <div className="mt-5 flex items-center justify-between rounded-[14px] bg-[#f2f9f0] border border-[#dcecd9] px-4 py-3 text-[13px]">
          <span className="text-[#4d6d61] font-medium">
            Saldo Utama tersedia
          </span>
          <strong className="font-bold text-[#022f3a]">
            {formatWithdrawRupiah(mainBalance)}
          </strong>
        </div>
      </section>
    </div>
  );
};
