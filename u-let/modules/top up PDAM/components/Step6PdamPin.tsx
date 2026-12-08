"use client";

import React, { useEffect, useRef } from "react";
import { Delete, Lock } from "lucide-react";
import { formatPdamRupiah } from "../utils/pdam-helpers";

interface Step6PdamPinProps {
  totalPayment: number;
  pin: string;
  pinError: string;
  simulatePending: boolean;
  simulateFailed: boolean;
  isDemo: boolean;
  isSubmitting: boolean;
  onChangePin: (next: string) => void;
  onTogglePending: (val: boolean) => void;
  onToggleFailed: (val: boolean) => void;
  onSubmitPin?: () => void;
}

export const Step6PdamPin: React.FC<Step6PdamPinProps> = ({
  totalPayment,
  pin,
  pinError,
  simulatePending,
  simulateFailed,
  isDemo,
  isSubmitting,
  onChangePin,
  onTogglePending,
  onToggleFailed,
  onSubmitPin,
}) => {
  const pinRef = useRef(pin);
  const submittingRef = useRef(isSubmitting);
  const onChangePinRef = useRef(onChangePin);
  const onSubmitPinRef = useRef(onSubmitPin);

  useEffect(() => {
    pinRef.current = pin;
  }, [pin]);
  useEffect(() => {
    submittingRef.current = isSubmitting;
  }, [isSubmitting]);
  useEffect(() => {
    onChangePinRef.current = onChangePin;
  }, [onChangePin]);
  useEffect(() => {
    onSubmitPinRef.current = onSubmitPin;
  }, [onSubmitPin]);

  const handleKeyPress = (val: string) => {
    if (isSubmitting) return;
    if (val === "clear") {
      onChangePin("");
      return;
    }
    if (val === "del") {
      onChangePin(pin.slice(0, -1));
      return;
    }
    if (pin.length < 6) {
      onChangePin(pin + val);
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
          onChangePinRef.current(next);
        }
      } else if (e.key === "Backspace") {
        e.preventDefault();
        const next = current.slice(0, -1);
        pinRef.current = next;
        onChangePinRef.current(next);
      } else if (e.key === "Delete" || e.key === "Escape") {
        e.preventDefault();
        pinRef.current = "";
        onChangePinRef.current("");
      } else if (e.key === "Enter" && current.length === 6) {
        e.preventDefault();
        onSubmitPinRef.current?.();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "del"];

  return (
    <div className="max-w-sm mx-auto py-2 text-center space-y-4 animate-fadeIn">
      <div className="w-12 h-12 rounded-2xl bg-[#eaf8e5] text-[#17703b] grid place-items-center mx-auto">
        <Lock className="w-6 h-6" />
      </div>

      <div className="space-y-1">
        <h2 className="font-heading font-extrabold text-xl text-[#022f3a]">
          Masukkan PIN U-LET
        </h2>
        <p className="text-xs text-[#698084] leading-relaxed">
          Masukkan PIN 6 digit untuk menyetujui pembayaran sebesar{" "}
          <strong className="text-[#022f3a]">{formatPdamRupiah(totalPayment)}</strong>.
        </p>
      </div>

      {/* Indikator 6 Titik */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-center gap-3">
          {Array.from({ length: 6 }).map((_, idx) => {
            const filled = idx < pin.length;
            return (
              <span
                key={idx}
                className={`w-3.5 h-3.5 rounded-full border transition-all ${
                  filled
                    ? "bg-[#009339] border-[#009339] scale-110"
                    : "bg-[#eaf2eb] border-[#c8dacb]"
                }`}
              />
            );
          })}
        </div>
        <span className="block text-[11px] font-bold text-[#7c908b]">
          {pin.length}/6 digit
        </span>
        {pinError && (
          <p className="text-xs font-bold text-[#c44540] pt-0.5">{pinError}</p>
        )}
      </div>

      {/* Numeric Keypad Grid */}
      <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto pt-1">
        {keys.map((k) => {
          if (k === "clear") {
            return (
              <button
                key={k}
                type="button"
                disabled={isSubmitting}
                onClick={() => handleKeyPress("clear")}
                className="h-12 rounded-xl border border-[#dfebde] bg-[#f8fbf5] hover:bg-[#edf6e7] text-[11px] font-extrabold text-[#55706d] transition-colors cursor-pointer"
              >
                Hapus semua
              </button>
            );
          }
          if (k === "del") {
            return (
              <button
                key={k}
                type="button"
                disabled={isSubmitting}
                aria-label="Hapus satu digit"
                onClick={() => handleKeyPress("del")}
                className="h-12 rounded-xl border border-[#dfebde] bg-[#f8fbf5] hover:bg-[#edf6e7] text-[#325154] grid place-items-center transition-colors cursor-pointer"
              >
                <Delete className="w-5 h-5" />
              </button>
            );
          }
          return (
            <button
              key={k}
              type="button"
              disabled={isSubmitting}
              onClick={() => handleKeyPress(k)}
              className="h-12 rounded-xl border border-[#dfebde] bg-[#f8fbf5] hover:bg-[#e7f6e0] hover:border-[#9bd58d] active:scale-95 text-lg font-heading font-extrabold text-[#022f3a] transition-all cursor-pointer"
            >
              {k}
            </button>
          );
        })}
      </div>

      {/* Panel Simulasi Hasil Transaksi sesuai WF 19 Step 6 */}
      <div className="text-left p-3.5 rounded-2xl border border-[#e0ebe2] bg-[#f9fcf8] space-y-2">
        <span className="block text-[10px] font-extrabold uppercase tracking-wider text-[#647d7a]">
          Simulasi Hasil Transaksi
        </span>
        <label className="flex items-center gap-2 text-xs text-[#314f52] cursor-pointer">
          <input
            type="checkbox"
            checked={simulatePending}
            onChange={(e) => {
              const checked = e.target.checked;
              onTogglePending(checked);
              if (checked) onToggleFailed(false);
            }}
            className="w-4 h-4 accent-[#009339]"
          />
          <span>Simulasikan status Pending</span>
        </label>
        <label className="flex items-center gap-2 text-xs text-[#314f52] cursor-pointer">
          <input
            type="checkbox"
            checked={simulateFailed}
            onChange={(e) => {
              const checked = e.target.checked;
              onToggleFailed(checked);
              if (checked) onTogglePending(false);
            }}
            className="w-4 h-4 accent-[#c44540]"
          />
          <span>Simulasikan transaksi Gagal</span>
        </label>
        {isDemo && (
          <p className="text-[11px] text-[#6d8380] pt-1">
            PIN demo: <strong className="text-[#022f3a]">123456</strong>
          </p>
        )}
      </div>
    </div>
  );
};
