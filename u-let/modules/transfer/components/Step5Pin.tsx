"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import { UletLoader } from "@/components/brand";

interface Step5PinProps {
  amount: number;
  onBack: () => void;
  onSubmitPin: (pin: string, simulateFailure: boolean) => Promise<void>;
  showToast: (msg: string) => void;
}

export const Step5Pin: React.FC<Step5PinProps> = ({
  amount,
  onBack,
  onSubmitPin,
  showToast,
}) => {
  const [pin, setPin] = useState<string>("");
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formattedAmount = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

  // Keypad clicks
  const handleKeyClick = (val: string) => {
    if (isSubmitting) return;
    if (val === "clear") {
      setPin("");
    } else if (val === "back") {
      setPin((prev) => prev.slice(0, -1));
    } else {
      if (pin.length < 6) {
        setPin((prev) => prev + val);
      }
    }
  };

  const handleConfirm = useCallback(async () => {
    if (pin.length !== 6) {
      showToast("Masukkan 6 digit PIN transaksi.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitPin(pin, simulateFailure);
    } catch (err: unknown) {
      showToast(
        err instanceof Error ? err.message : "Gagal memproses transaksi."
      );
      setPin("");
    } finally {
      setIsSubmitting(false);
    }
  }, [pin, showToast, onSubmitPin, simulateFailure]);

  const pinLengthRef = useRef(0);
  const confirmRef = useRef(handleConfirm);
  const submittingRef = useRef(isSubmitting);

  useEffect(() => {
    pinLengthRef.current = pin.length;
  }, [pin]);
  useEffect(() => {
    confirmRef.current = handleConfirm;
  }, [handleConfirm]);
  useEffect(() => {
    submittingRef.current = isSubmitting;
  }, [isSubmitting]);

  // Keyboard listener for 0-9, Backspace, Delete/Escape, Enter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (submittingRef.current) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (["INPUT", "TEXTAREA", "SELECT"].includes((e.target as HTMLElement)?.tagName)) {
        if ((e.target as HTMLElement).getAttribute("type") !== "checkbox") return;
      }

      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        setPin((prev) => (prev.length < 6 ? prev + e.key : prev));
      } else if (e.key === "Backspace") {
        e.preventDefault();
        setPin((prev) => prev.slice(0, -1));
      } else if (e.key === "Delete" || e.key === "Escape") {
        e.preventDefault();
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
    <div className="pin-card max-w-[450px] mx-auto text-center space-y-4 animate-fadeIn">
      {/* Icon Lock (WF 9 Step 5) */}
      <div className="w-14 h-14 rounded-2xl bg-[#edf8e8] text-[#32864a] flex items-center justify-center mx-auto mb-2 shadow-sm">
        <svg className="w-7 h-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect height="11" rx="2" ry="2" width="18" x="3" y="11" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </div>

      <div>
        <h2 className="font-heading font-extrabold text-xl text-[#022f3a]">
          Masukkan PIN U-LET
        </h2>
        <p className="text-xs text-[#6e8588] mt-1">
          Masukkan PIN 6 digit untuk menyetujui transaksi sebesar <b>{formattedAmount}</b>.
        </p>
      </div>

      {/* 6 PIN Dots (WF 9) */}
      <div className="flex justify-center gap-3 my-4">
        {[0, 1, 2, 3, 4, 5].map((idx) => {
          const isFilled = pin.length > idx;
          return (
            <div
              key={idx}
              className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                isFilled
                  ? "bg-[#009339] border-[#009339] shadow-[0_0_0_4px_rgba(0,147,57,0.15)]"
                  : "border-[#b9cbc0] bg-white"
              }`}
            />
          );
        })}
      </div>

      <div className="text-[11px] font-bold text-[#82938f]">
        {pin.length}/6 digit
      </div>

      {/* Numeric Keypad 3x4 (WF 9 Step 5) */}
      <div className="grid grid-cols-3 gap-2.5 max-w-[240px] mx-auto my-3">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9"].map((digit) => (
          <button
            key={digit}
            type="button"
            disabled={isSubmitting}
            onClick={() => handleKeyClick(digit)}
            className="h-12 rounded-xl bg-white hover:bg-[#edf7ea] border border-[#dce8df] text-[#022f3a] font-bold text-base transition-all active:scale-95 shadow-sm cursor-pointer"
          >
            {digit}
          </button>
        ))}
        {/* Baris 4: Hapus Semua, 0, Hapus satu */}
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => handleKeyClick("clear")}
          className="h-12 rounded-xl bg-[#fafbfa] hover:bg-[#f2f4f2] border border-[#dce8df] text-[#b54c4c] font-bold text-[11px] transition-all active:scale-95 cursor-pointer"
        >
          Reset
        </button>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => handleKeyClick("0")}
          className="h-12 rounded-xl bg-white hover:bg-[#edf7ea] border border-[#dce8df] text-[#022f3a] font-bold text-base transition-all active:scale-95 shadow-sm cursor-pointer"
        >
          0
        </button>
        <button
          type="button"
          disabled={isSubmitting}
          onClick={() => handleKeyClick("back")}
          className="h-12 rounded-xl bg-[#fafbfa] hover:bg-[#f2f4f2] border border-[#dce8df] text-[#486366] font-bold text-sm transition-all active:scale-95 flex items-center justify-center cursor-pointer"
        >
          ⌫
        </button>
      </div>

      {/* Checkbox Simulasi Pengujian Rollback (WF 9 Catatan Prototype) */}
      <div className="pt-2">
        <label className="inline-flex items-center gap-2 p-2.5 rounded-xl bg-[#fff7d9] border border-[#edd79d] text-left text-[11px] text-[#785700] cursor-pointer">
          <input
            type="checkbox"
            checked={simulateFailure}
            onChange={(e) => setSimulateFailure(e.target.checked)}
            className="w-4 h-4 rounded text-[#009339] focus:ring-[#7ed957] accent-[#009339]"
          />
          <span>Simulasikan satu sumber gagal (Uji coba Atomic Rollback 100%)</span>
        </label>
      </div>

      {/* Footer Actions */}
      <div className="footer-actions grid grid-cols-2 gap-3 pt-3 border-t border-[#edf2ee]">
        <button
          type="button"
          disabled={isSubmitting}
          onClick={onBack}
          className="btn btn-outline py-3 px-4 rounded-xl border border-[#d6e7d0] bg-[#edf5e9] text-[#185b3e] text-xs font-bold hover:bg-[#e4efe0] transition-all cursor-pointer"
        >
          Kembali
        </button>
        <button
          type="button"
          disabled={pin.length !== 6 || isSubmitting}
          onClick={handleConfirm}
          className={`btn btn-primary py-3 px-4 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
            pin.length !== 6 || isSubmitting
              ? "bg-[#dce6dc] text-[#91a396] cursor-not-allowed"
              : "bg-[#7ed957] hover:bg-[#6ecb46] text-[#022f3a] shadow-sm"
          }`}
        >
          {isSubmitting ? (
            <UletLoader
              variant="inline"
              size="sm"
              tone="on-primary"
              label="Memproses..."
            />
          ) : (
            <span>Konfirmasi</span>
          )}
        </button>
      </div>
    </div>
  );
};
