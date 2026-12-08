"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";

interface Step4PinProps {
  amount: number;
  onBack: () => void;
  onSubmitPin: (pin: string, simulateFailure: boolean) => Promise<void>;
  showToast: (msg: string) => void;
}

export const Step4Pin: React.FC<Step4PinProps> = ({
  amount,
  onBack,
  onSubmitPin,
  showToast,
}) => {
  const [pin, setPin] = useState<string>("");
  const [simulateFailure, setSimulateFailure] = useState<boolean>(false);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  const formattedAmount = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);

  const handleKey = (k: string) => {
    if (isSubmitting) return;

    if (k === "clear") {
      setPin("");
    } else if (k === "del") {
      setPin((prev) => prev.slice(0, -1));
    } else {
      if (pin.length < 6) {
        setPin((prev) => prev + k);
      }
    }
  };

  const handleConfirm = useCallback(async () => {
    if (pin.length !== 6) {
      showToast("Masukkan 6 digit PIN akun Anda.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitPin(pin, simulateFailure);
    } catch {
      setPin("");
      // showToast handled in parent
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

  // Listen to physical keyboard events (0-9, Backspace, Delete/Escape, Enter)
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
    <div className="pin-card max-w-[440px] mx-auto text-center space-y-4 py-2 animate-fadeIn">
      {/* Icon Lock (WF 10) */}
      <div className="pin-lock w-14 h-14 rounded-2xl bg-[#eff8eb] text-[#288448] border border-[#dcefd7] flex items-center justify-center mx-auto shadow-xs">
        <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect height="11" rx="2" ry="2" width="18" x="3" y="11" />
          <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
      </div>

      <div>
        <h2 className="font-heading font-black text-xl sm:text-2xl text-[#022f3a]">
          Masukkan PIN U-LET
        </h2>
        <p className="text-xs text-[#6e8588] mt-1 max-w-[340px] mx-auto">
          Masukkan PIN 6 digit untuk menyetujui transaksi sebesar{" "}
          <b className="text-[#022f3a]">{formattedAmount}</b>.
        </p>
      </div>

      {/* 6 Dots Indicator & Counter (WF 10) */}
      <div>
        <div className="pin-dots flex items-center justify-center gap-3.5 my-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <span
              key={i}
              className={`w-3.5 h-3.5 rounded-full border-2 transition-all ${
                i < pin.length
                  ? "bg-[#009339] border-[#009339] shadow-[0_0_0_4px_rgba(0,147,57,0.12)] scale-110"
                  : "bg-white border-[#b9cbc0]"
              }`}
            />
          ))}
        </div>
        <div className="pin-count text-[11px] font-bold text-[#869b93]">
          {pin.length}/6 digit
        </div>
      </div>

      {/* 3x4 Numeric Keypad (WF 10) */}
      <div className="pin-pad grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto pt-1">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "del"].map(
          (k) => (
            <button
              key={k}
              type="button"
              onClick={() => handleKey(k)}
              disabled={isSubmitting}
              className="h-12 rounded-2xl border border-[#dfe8e0] bg-white hover:bg-[#f2faee] active:bg-[#e4f5de] text-base font-heading font-extrabold text-[#173e44] shadow-xs hover:border-[#b8dcad] transition-all cursor-pointer flex items-center justify-center disabled:opacity-50"
            >
              {k === "clear" ? (
                <span className="text-xs font-bold text-[#68857f]">Hapus</span>
              ) : k === "del" ? (
                <svg className="w-4 h-4 text-[#68857f]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M21 4H8l-7 8 7 8h13a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2z" />
                  <path d="m18 9-6 6M12 9l6 6" />
                </svg>
              ) : (
                k
              )}
            </button>
          )
        )}
      </div>

      {/* Testing Simulation Checkbox (WF 10) */}
      <div className="pt-2">
        <label className="pin-fail inline-flex items-center gap-2 text-xs font-semibold text-[#5a7674] cursor-pointer">
          <input
            type="checkbox"
            checked={simulateFailure}
            onChange={(e) => setSimulateFailure(e.target.checked)}
            className="w-4 h-4 rounded text-[#009339] accent-[#009339] cursor-pointer"
          />
          <span>Simulasikan satu sumber gagal (rollback)</span>
        </label>
      </div>

      {/* Footer Actions */}
      <div className="panel-footer pt-4 border-t border-[#edf2ee] flex items-center justify-between gap-3 mt-6">
        <button
          type="button"
          onClick={onBack}
          disabled={isSubmitting}
          className="btn btn-outline min-h-[44px] px-5 rounded-xl border border-[#d7e4dc] bg-white text-xs font-bold text-[#59716c] hover:bg-[#f7fbf6] transition-all cursor-pointer disabled:opacity-50"
        >
          Kembali
        </button>
        <button
          type="button"
          disabled={pin.length !== 6 || isSubmitting}
          onClick={handleConfirm}
          className="btn btn-primary min-h-[44px] px-6 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#163d28] text-xs font-bold shadow-md shadow-[#7ed957]/20 flex items-center gap-2 transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              <span>Memproses...</span>
            </span>
          ) : (
            <span>Konfirmasi</span>
          )}
        </button>
      </div>
    </div>
  );
};
