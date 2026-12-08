"use client";

import React, { useEffect, useRef } from "react";
import { Lock } from "lucide-react";
import { formatDonasiMoney } from "../utils/donasi-helpers";

interface Step6DonasiPinProps {
  amount: number;
  pin: string;
  pinError: string;
  isDemo: boolean;
  simulatePending: boolean;
  simulateFailed: boolean;
  isSubmitting: boolean;
  onPinChange: (nextPin: string) => void;
  onTogglePending: (checked: boolean) => void;
  onToggleFailed: (checked: boolean) => void;
  onSubmitPin?: () => void;
}

const KEYPAD_KEYS = [
  "1",
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "clear",
  "0",
  "del",
] as const;

export const Step6DonasiPin: React.FC<Step6DonasiPinProps> = ({
  amount,
  pin,
  pinError,
  isDemo,
  simulatePending,
  simulateFailed,
  isSubmitting,
  onPinChange,
  onTogglePending,
  onToggleFailed,
  onSubmitPin,
}) => {
  const pinRef = useRef(pin);
  const submittingRef = useRef(isSubmitting);
  const onPinChangeRef = useRef(onPinChange);
  const onSubmitPinRef = useRef(onSubmitPin);

  useEffect(() => {
    pinRef.current = pin;
  }, [pin]);
  useEffect(() => {
    submittingRef.current = isSubmitting;
  }, [isSubmitting]);
  useEffect(() => {
    onPinChangeRef.current = onPinChange;
  }, [onPinChange]);
  useEffect(() => {
    onSubmitPinRef.current = onSubmitPin;
  }, [onSubmitPin]);

  const handleKeyPress = (key: string) => {
    if (isSubmitting) return;
    if (key === "clear") {
      onPinChange("");
      return;
    }
    if (key === "del") {
      onPinChange(pin.slice(0, -1));
      return;
    }
    if (/^\d$/.test(key) && pin.length < 6) {
      onPinChange(pin + key);
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (submittingRef.current) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName) &&
        target.getAttribute("type") !== "checkbox"
      ) {
        return;
      }

      const current = pinRef.current;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        if (current.length < 6) {
          const next = current + e.key;
          pinRef.current = next;
          onPinChangeRef.current(next);
        }
      } else if (e.key === "Backspace") {
        e.preventDefault();
        const next = current.slice(0, -1);
        pinRef.current = next;
        onPinChangeRef.current(next);
      } else if (e.key === "Delete" || e.key === "Escape") {
        e.preventDefault();
        pinRef.current = "";
        onPinChangeRef.current("");
      } else if (e.key === "Enter" && current.length === 6) {
        e.preventDefault();
        onSubmitPinRef.current?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="max-w-[440px] mx-auto animate-fadeIn">
      <div className="rounded-[24px] border border-[#dce8de] bg-white px-6 py-7 text-center shadow-[0_10px_28px_rgba(2,47,58,0.05)] mb-4">
        <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eef8e8] text-[#009339]">
          <Lock className="w-5 h-5" />
        </div>

        <h2 className="font-heading text-[20px] font-bold text-[#022f3a] mb-1.5">
          Masukkan PIN U-LET
        </h2>

        <p className="text-[13px] text-[#5c7579] mb-5 leading-relaxed">
          Masukkan PIN 6 digit untuk menyetujui donasi sebesar{" "}
          <b className="text-[#022f3a]">{formatDonasiMoney(amount)}</b>.
        </p>

        {/* 6 Masked PIN Dots */}
        <div
          className="flex items-center justify-center gap-3.5 mb-2"
          role="group"
          aria-label="Enam digit PIN"
        >
          {Array.from({ length: 6 }, (_, i) => {
            const filled = i < pin.length;
            return (
              <span
                key={i}
                className={`h-3.5 w-3.5 rounded-full border transition-all ${
                  filled
                    ? "bg-[#022f3a] border-[#022f3a] scale-110"
                    : "bg-[#f1f6f2] border-[#bfd2c4]"
                }`}
              />
            );
          })}
        </div>

        <div className="text-[12px] font-medium text-[#6f8589] mb-5">
          {pin.length}/6 digit
        </div>

        {/* 3x4 Keypad */}
        <div className="grid grid-cols-3 gap-2.5 max-w-[290px] mx-auto">
          {KEYPAD_KEYS.map((key) => {
            const isUtility = key === "clear" || key === "del";
            const label = key === "clear" ? "C" : key === "del" ? "⌫" : key;
            const ariaLabel =
              key === "clear"
                ? "Hapus semua PIN"
                : key === "del"
                ? "Hapus digit terakhir"
                : `Angka ${key}`;

            return (
              <button
                key={key}
                type="button"
                disabled={isSubmitting}
                aria-label={ariaLabel}
                onClick={() => handleKeyPress(key)}
                className={`h-12 rounded-[14px] text-[18px] font-bold transition-all active:scale-95 cursor-pointer disabled:opacity-50 ${
                  isUtility
                    ? "bg-[#f2f6f3] text-[#4c676b] hover:bg-[#e5eee7] text-[15px]"
                    : "bg-[#f9fcf9] border border-[#e0ece2] text-[#022f3a] hover:bg-[#eef8e8] hover:border-[#7ed957]"
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {pinError && (
          <p className="mt-4 text-[13px] font-semibold text-[#dc2626]">
            {pinError}
          </p>
        )}

        {isDemo && (
          <p className="mt-3 text-[12px] text-[#6d8387]">
            PIN demo: <b className="text-[#022f3a]">123456</b>
          </p>
        )}
      </div>

      {/* Panel Simulasi Status Transaksi */}
      <div className="rounded-[18px] border border-[#dce8de] bg-[#f8fbf8] px-5 py-4">
        <p className="text-[12px] font-bold uppercase tracking-[0.06em] text-[#55716c] mb-2.5">
          Simulasi hasil transaksi
        </p>

        <div className="space-y-2 text-[13.5px] text-[#022f3a]">
          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={simulatePending}
              disabled={isSubmitting}
              onChange={(e) => onTogglePending(e.target.checked)}
              className="h-4 w-4 rounded accent-[#009339]"
            />
            <span>Simulasikan status Pending</span>
          </label>

          <label className="flex items-center gap-2.5 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={simulateFailed}
              disabled={isSubmitting}
              onChange={(e) => onToggleFailed(e.target.checked)}
              className="h-4 w-4 rounded accent-[#dc2626]"
            />
            <span>Simulasikan transaksi Gagal</span>
          </label>
        </div>
      </div>
    </div>
  );
};
