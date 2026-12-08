"use client";

import React, { useEffect, useRef } from "react";
import { Lock } from "lucide-react";
import { formatRupiah } from "../utils/phone";

interface Step4PulsaPinProps {
  totalDue: number;
  itemLabel?: string;
  pin: string;
  simulatePending: boolean;
  simulateFailed: boolean;
  simulateDebitedFailure: boolean;
  isDemoUser: boolean;
  isSubmitting: boolean;
  onChangePin: (next: string) => void;
  onTogglePending: (checked: boolean) => void;
  onToggleFailed: (checked: boolean) => void;
  onToggleDebitedFailure: (checked: boolean) => void;
  onSubmitPin: () => void;
}

export const Step4PulsaPin: React.FC<Step4PulsaPinProps> = ({
  totalDue,
  itemLabel = "pembelian pulsa",
  pin,
  simulatePending,
  simulateFailed,
  simulateDebitedFailure,
  isDemoUser,
  isSubmitting,
  onChangePin,
  onTogglePending,
  onToggleFailed,
  onToggleDebitedFailure,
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

  const handleKeyPress = (k: string) => {
    if (isSubmitting) return;
    if (k === "clear") {
      onChangePin("");
    } else if (k === "del") {
      onChangePin(pin.slice(0, -1));
    } else if (/^\d$/.test(k) && pin.length < 6) {
      onChangePin(pin + k);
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
        onSubmitPinRef.current();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <div className="max-w-sm mx-auto text-center space-y-4 py-2 animate-fadeIn">
      <div className="w-14 h-14 rounded-2xl bg-[#edf8e8] text-[#268443] grid place-items-center mx-auto shadow-xs">
        <Lock className="w-6 h-6" />
      </div>

      <div className="space-y-1">
        <h2 className="font-heading font-extrabold text-xl text-[#022f3a]">
          Masukkan PIN U-LET
        </h2>
        <p className="text-xs text-[#61787d] leading-relaxed">
          Masukkan PIN 6 digit untuk menyetujui {itemLabel} sebesar{" "}
          <b className="text-[#022f3a]">{formatRupiah(totalDue)}</b>.
        </p>
      </div>

      {/* 6 Indikator PIN */}
      <div className="flex items-center justify-center gap-3 pt-1">
        {Array.from({ length: 6 }, (_, i) => (
          <span
            key={i}
            className={`w-3.5 h-3.5 rounded-full transition-all ${
              i < pin.length
                ? "bg-[#009339] scale-110 shadow-[0_0_0_4px_rgba(126,217,87,0.2)]"
                : "bg-[#dce7de]"
            }`}
          />
        ))}
      </div>
      <div className="text-xs font-bold text-[#61787d]">{pin.length}/6 digit</div>

      {/* Numeric Keypad */}
      <div className="grid grid-cols-3 gap-2.5 max-w-[270px] mx-auto pt-1">
        {["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "del"].map(
          (k) => (
            <button
              key={k}
              type="button"
              disabled={isSubmitting}
              onClick={() => handleKeyPress(k)}
              aria-label={
                k === "clear"
                  ? "Hapus semua PIN"
                  : k === "del"
                  ? "Hapus digit terakhir"
                  : `Angka ${k}`
              }
              className="h-12 rounded-xl border border-[#dce8df] bg-white hover:bg-[#f5faf3] active:scale-95 font-heading font-extrabold text-lg text-[#022f3a] transition-all cursor-pointer shadow-2xs"
            >
              {k === "clear" ? "C" : k === "del" ? "⌫" : k}
            </button>
          )
        )}
      </div>

      {/* Simulasi Pengujian (Pending & Failed saling eksklusif) */}
      <div className="pt-2 space-y-2 text-left max-w-[280px] mx-auto bg-[#f8fbf8] border border-[#e3ece5] rounded-2xl p-3">
        <label className="flex items-center gap-2 text-xs text-[#3b575b] cursor-pointer">
          <input
            type="checkbox"
            checked={simulatePending}
            onChange={(e) => onTogglePending(e.target.checked)}
            className="rounded border-[#bfd3c3] text-[#009339] focus:ring-[#7ed957]"
          />
          <span>Simulasikan status Pending</span>
        </label>

        <label className="flex items-center gap-2 text-xs text-[#3b575b] cursor-pointer">
          <input
            type="checkbox"
            checked={simulateFailed}
            onChange={(e) => onToggleFailed(e.target.checked)}
            className="rounded border-[#bfd3c3] text-[#009339] focus:ring-[#7ed957]"
          />
          <span>Simulasikan transaksi Gagal</span>
        </label>

        {simulateFailed && (
          <label className="flex items-center gap-2 pl-5 text-xs text-[#694846] cursor-pointer">
            <input
              type="checkbox"
              checked={simulateDebitedFailure}
              onChange={(e) => onToggleDebitedFailure(e.target.checked)}
              className="rounded border-[#d4b6b4] text-[#b84742] focus:ring-[#e34b46]"
            />
            <span>Simulasikan saldo sempat terdebit</span>
          </label>
        )}
      </div>

      {isDemoUser && (
        <p className="text-xs text-[#6f8387]">
          PIN demo: <b className="text-[#022f3a]">123456</b>
        </p>
      )}
    </div>
  );
};
