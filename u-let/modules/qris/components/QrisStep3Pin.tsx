"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { Lock, Delete, RotateCcw, AlertCircle } from "lucide-react";
import { UletLoader } from "@/components/brand";

interface QrisStep3PinProps {
  totalBayarAkhir: number;
  onBack: () => void;
  onSubmitPin: (pin: string, simulateRollback: boolean) => Promise<void>;
  isLoading: boolean;
}

export function QrisStep3Pin({
  totalBayarAkhir,
  onBack,
  onSubmitPin,
  isLoading,
}: QrisStep3PinProps) {
  const [pin, setPin] = useState<string>("");
  const [simulateRollback, setSimulateRollback] = useState<boolean>(false);
  const [pinError, setPinError] = useState<string | null>(null);

  const handleKeyPress = (num: string) => {
    if (isLoading) return;
    setPinError(null);
    if (pin.length < 6) {
      setPin((prev) => prev + num);
    }
  };

  const handleDeleteOne = () => {
    if (isLoading) return;
    setPinError(null);
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClearAll = () => {
    if (isLoading) return;
    setPinError(null);
    setPin("");
  };

  const handleConfirm = useCallback(async () => {
    if (pin.length !== 6 || isLoading) return;
    try {
      setPinError(null);
      await onSubmitPin(pin, simulateRollback);
    } catch (err: unknown) {
      setPinError(
        err instanceof Error
          ? err.message
          : "PIN yang Anda masukkan salah. Coba lagi."
      );
      setPin("");
    }
  }, [pin, isLoading, onSubmitPin, simulateRollback]);

  const pinLengthRef = useRef(0);
  const confirmRef = useRef(handleConfirm);
  const loadingRef = useRef(isLoading);

  useEffect(() => {
    pinLengthRef.current = pin.length;
  }, [pin]);
  useEffect(() => {
    confirmRef.current = handleConfirm;
  }, [handleConfirm]);
  useEffect(() => {
    loadingRef.current = isLoading;
  }, [isLoading]);

  // Keyboard listener for 0-9, Backspace, Delete/Escape, Enter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (loadingRef.current) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName)) {
        if ((e.target as HTMLElement).getAttribute("type") !== "checkbox") return;
      }

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        setPinError(null);
        setPin((prev) => (prev.length < 6 ? prev + e.key : prev));
      } else if (e.key === "Backspace") {
        e.preventDefault();
        setPinError(null);
        setPin((prev) => prev.slice(0, -1));
      } else if (e.key === "Delete" || e.key === "Escape") {
        e.preventDefault();
        setPinError(null);
        setPin("");
      } else if (e.key === "Enter" && pinLengthRef.current === 6) {
        e.preventDefault();
        void confirmRef.current();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="space-y-5">
      {/* SECTION 1: LOCK ICON & HEADLINE */}
      <div className="text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-[#eaf7e4] text-[#009339]">
          <Lock className="h-7 w-7 stroke-[2]" />
        </div>
        <h3 className="mt-3 font-heading text-lg font-bold text-[#022f3a]">
          Masukkan PIN U-LET
        </h3>
        <p className="mt-1 text-xs text-[#71858a]">
          Masukkan PIN 6 digit untuk menyetujui transaksi sebesar{" "}
          <strong className="text-[#009339]">
            Rp{totalBayarAkhir.toLocaleString("id-ID")}
          </strong>
        </p>
      </div>

      {/* SECTION 2: PIN DOTS INDICATOR */}
      <div className="flex flex-col items-center justify-center gap-2">
        <div className="flex items-center gap-3">
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const isFilled = idx < pin.length;
            return (
              <div
                key={idx}
                className={`h-4 w-4 rounded-full transition-all duration-150 ${
                  isFilled
                    ? "scale-110 bg-[#009339] shadow-sm shadow-[#009339]/30"
                    : "border-2 border-[#cfe0d5] bg-white"
                }`}
              />
            );
          })}
        </div>
        <span className="text-[11px] font-semibold text-[#81928d]">
          {pin.length}/6 digit
        </span>
      </div>

      {/* PIN Error feedback */}
      {pinError && (
        <div className="flex items-center justify-center gap-1.5 text-center text-xs font-semibold text-[#e75d58]">
          <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
          <span>{pinError}</span>
        </div>
      )}

      {/* Prototype simulator control */}
      <div className="mx-auto max-w-xs rounded-xl border border-dashed border-[#d8e5dc] bg-[#f9fbf8] p-2 text-center">
        <label className="flex cursor-pointer items-center justify-center gap-2 text-[11px] font-medium text-[#62777b]">
          <input
            type="checkbox"
            checked={simulateRollback}
            onChange={(e) => setSimulateRollback(e.target.checked)}
            className="h-3.5 w-3.5 rounded-sm accent-[#e75d58]"
          />
          <span>Simulasikan satu sumber gagal (Rollback)</span>
        </label>
      </div>

      {/* SECTION 3: NUMERIC KEYPAD */}
      <div className="mx-auto grid max-w-xs grid-cols-3 gap-2.5">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button
            key={num}
            type="button"
            disabled={isLoading}
            onClick={() => handleKeyPress(num.toString())}
            className="flex h-12 items-center justify-center rounded-2xl border border-[#dfe8e2] bg-white font-heading text-lg font-bold text-[#022f3a] shadow-2xs transition hover:bg-[#edf5e8] active:scale-95 disabled:opacity-50"
          >
            {num}
          </button>
        ))}

        {/* Clear all */}
        <button
          type="button"
          disabled={isLoading || pin.length === 0}
          onClick={handleClearAll}
          className="flex h-12 items-center justify-center rounded-2xl border border-[#dfe8e2] bg-white text-xs font-bold text-[#71858a] shadow-2xs transition hover:bg-[#fff0ef] hover:text-[#b5423d] active:scale-95 disabled:opacity-30"
        >
          <RotateCcw className="h-4 w-4" />
        </button>

        {/* Digit 0 */}
        <button
          type="button"
          disabled={isLoading}
          onClick={() => handleKeyPress("0")}
          className="flex h-12 items-center justify-center rounded-2xl border border-[#dfe8e2] bg-white font-heading text-lg font-bold text-[#022f3a] shadow-2xs transition hover:bg-[#edf5e8] active:scale-95 disabled:opacity-50"
        >
          0
        </button>

        {/* Backspace */}
        <button
          type="button"
          disabled={isLoading || pin.length === 0}
          onClick={handleDeleteOne}
          className="flex h-12 items-center justify-center rounded-2xl border border-[#dfe8e2] bg-white text-[#42676c] shadow-2xs transition hover:bg-[#edf5e8] active:scale-95 disabled:opacity-30"
        >
          <Delete className="h-5 w-5" />
        </button>
      </div>

      {/* FOOTER ACTIONS */}
      <div className="flex gap-3 pt-2">
        <button
          type="button"
          disabled={isLoading}
          onClick={onBack}
          className="flex-1 rounded-xl border border-[#dce8e2] bg-white py-3 text-xs font-bold text-[#31565c] transition hover:bg-[#edf5e8] active:scale-95 disabled:opacity-50"
        >
          Kembali
        </button>

        <button
          type="button"
          disabled={pin.length !== 6 || isLoading}
          onClick={handleConfirm}
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#7ed957] py-3 text-xs font-extrabold text-[#063c43] shadow-md shadow-[#7ed957]/30 transition hover:bg-[#8ee267] active:scale-95 disabled:cursor-not-allowed disabled:bg-[#d8eed3] disabled:text-[#889d84]"
        >
          {isLoading ? (
            <UletLoader
              variant="inline"
              size="sm"
              tone="on-primary"
              label="Memproses SNAP BI..."
            />
          ) : (
            <span>Konfirmasi Transaksi</span>
          )}
        </button>
      </div>
    </div>
  );
}
