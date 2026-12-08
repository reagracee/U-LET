"use client";

import React, { useEffect, useRef } from "react";
import { Delete, Lock } from "lucide-react";
import { formatPlnMoney } from "../utils/pln-helpers";

interface Step6PlnPinProps {
  totalDue: number;
  pin: string;
  pinError: string | null;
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

export const Step6PlnPin: React.FC<Step6PlnPinProps> = ({
  totalDue,
  pin,
  pinError,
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

  const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "clear", "0", "del"];

  return (
    <div className="max-w-[440px] mx-auto text-center pt-1">
      <div className="w-12 h-12 rounded-2xl bg-[#eff8eb] text-[#268449] grid place-items-center mx-auto mb-3.5">
        <Lock className="w-5.5 h-5.5" strokeWidth={1.9} />
      </div>

      <h2 className="text-[21px] font-heading font-extrabold text-[#022f3a] leading-tight">
        Masukkan PIN U-LET
      </h2>
      <p className="text-xs text-[#687e75] mt-1.5 mb-4">
        Masukkan PIN 6 digit untuk menyetujui pembayaran sebesar{" "}
        <strong className="text-[#247b47]">{formatPlnMoney(totalDue)}</strong>.
      </p>

      {/* 6 Indikator Dot PIN */}
      <div
        className="flex justify-center gap-3 my-4"
        role="group"
        aria-label="Enam digit PIN"
      >
        {Array.from({ length: 6 }).map((_, idx) => {
          const filled = idx < pin.length;
          return (
            <span
              key={idx}
              className={`w-3.5 h-3.5 rounded-full border-[1.5px] transition-all ${
                filled
                  ? "bg-[#009339] border-[#009339] shadow-[0_0_0_4px_rgba(0,147,57,0.12)]"
                  : "bg-white border-[#b9cbc0]"
              }`}
            />
          );
        })}
      </div>

      <div className="text-[11px] text-[#7c9088]">{pin.length}/6 digit</div>

      {/* Keypad 3 Kolom: 1-9, C, 0, Delete */}
      <div className="grid grid-cols-3 gap-2 w-[196px] mx-auto my-4">
        {keys.map((k) => {
          const isUtil = k === "clear" || k === "del";
          return (
            <button
              key={k}
              type="button"
              disabled={isSubmitting}
              aria-label={
                k === "clear"
                  ? "Hapus semua PIN"
                  : k === "del"
                  ? "Hapus digit terakhir"
                  : `Angka ${k}`
              }
              onClick={() => handleKeyPress(k)}
              className={`h-12 rounded-xl border border-[#e1eae3] bg-white font-bold transition hover:bg-[#f0f8ed] hover:border-[#c3dfbb] hover:-translate-y-0.5 active:scale-95 disabled:opacity-50 flex items-center justify-center ${
                isUtil
                  ? "text-xs text-[#6e8588]"
                  : "text-[17px] text-[#21484d]"
              }`}
            >
              {k === "clear" ? (
                "C"
              ) : k === "del" ? (
                <Delete className="w-4 h-4" />
              ) : (
                k
              )}
            </button>
          );
        })}
      </div>

      <p className="min-h-4 text-[11px] font-medium text-[#cf4b4b]" role="alert">
        {pinError || ""}
      </p>

      {isDemoUser && (
        <p className="mt-1.5 text-[10px] text-[#7e9289]">
          PIN demo: <b className="text-[#4a6a5e]">123456</b>
        </p>
      )}

      {/* Panel Simulasi Hasil Transaksi (WF 18 Step 6) */}
      <div className="mt-4 p-3.5 rounded-xl border border-[#e5ece6] bg-[#fbfdfb] text-left">
        <p className="text-[11px] font-bold text-[#5f7c70] mb-2">
          Simulasi hasil transaksi
        </p>

        <label className="flex items-center gap-2 text-[11px] text-[#55716a] my-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={simulatePending}
            onChange={(e) => onTogglePending(e.target.checked)}
            className="w-3.5 h-3.5 accent-[#009339]"
          />
          <span>Simulasikan status Pending</span>
        </label>

        <label className="flex items-center gap-2 text-[11px] text-[#55716a] my-1.5 cursor-pointer">
          <input
            type="checkbox"
            checked={simulateFailed}
            onChange={(e) => onToggleFailed(e.target.checked)}
            className="w-3.5 h-3.5 accent-[#009339]"
          />
          <span>Simulasikan transaksi Gagal</span>
        </label>

        {simulateFailed && (
          <div className="mt-1 ml-5 pl-2.5 border-l-2 border-[#e3eee0]">
            <label className="flex items-center gap-2 text-[11px] text-[#55716a] cursor-pointer">
              <input
                type="checkbox"
                checked={simulateDebitedFailure}
                onChange={(e) => onToggleDebitedFailure(e.target.checked)}
                className="w-3.5 h-3.5 accent-[#009339]"
              />
              <span>Saldo sempat terdebit (auto refund)</span>
            </label>
          </div>
        )}
      </div>
    </div>
  );
};
