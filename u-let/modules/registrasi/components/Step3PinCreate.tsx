"use client";

import React, { useEffect, useRef, useState } from "react";
import { ArrowRight, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { UletLoader } from "@/components/brand";
import { Step3PinSchema } from "../schemas/registrasi.schema";
import { RegistrationFormData } from "../types";

interface Step3PinCreateProps {
  formData: RegistrationFormData;
  setFormData: React.Dispatch<React.SetStateAction<RegistrationFormData>>;
  onSubmitPin: () => void;
  isLoading: boolean;
  errorMessage?: string | null;
}

export default function Step3PinCreate({
  formData,
  setFormData,
  onSubmitPin,
  isLoading,
  errorMessage,
}: Step3PinCreateProps) {
  // Mode: "create" (Buat PIN) atau "confirm" (Konfirmasi PIN)
  const [subStage, setSubStage] = useState<"create" | "confirm">("create");
  const [showPin, setShowPin] = useState(false);
  const [showConfirmPin, setShowConfirmPin] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const subStageRef = useRef(subStage);
  const pinInputRef = useRef<HTMLInputElement>(null);
  const confirmPinInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    subStageRef.current = subStage;
    if (subStage === "create") {
      pinInputRef.current?.focus();
    } else {
      confirmPinInputRef.current?.focus();
    }
  }, [subStage]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isLoading) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) {
        return;
      }

      const field = subStageRef.current === "create" ? "pin" : "confirmPin";
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        setValidationError(null);
        setFormData((prev) => ({
          ...prev,
          [field]: prev[field].length < 6 ? prev[field] + e.key : prev[field],
        }));
      } else if (e.key === "Backspace") {
        e.preventDefault();
        setValidationError(null);
        setFormData((prev) => ({
          ...prev,
          [field]: prev[field].slice(0, -1),
        }));
      } else if (e.key === "Delete" || e.key === "Escape") {
        e.preventDefault();
        setValidationError(null);
        setFormData((prev) => ({
          ...prev,
          [field]: "",
        }));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isLoading, setFormData]);

  // Lanjut dari Buat PIN ke Konfirmasi PIN
  const handleNextToConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    // Validasi format PIN 6 digit numerik dan bukan angka berurutan/sama
    if (formData.pin.length !== 6 || !/^\d{6}$/.test(formData.pin)) {
      setValidationError("PIN harus terdiri dari tepat 6 digit angka numerik.");
      return;
    }

    // Cek sequential/repeated per BR-02
    if (/^(\d)\1{5}$/.test(formData.pin) || "0123456789".includes(formData.pin) || "9876543210".includes(formData.pin)) {
      setValidationError("PIN terlalu mudah ditebak! Jangan gunakan angka berurutan (misal: 123456) atau angka yang sama (misal: 111111).");
      return;
    }

    setSubStage("confirm");
  };

  // Konfirmasi PIN dan simpan
  const handleConfirmSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const result = Step3PinSchema.safeParse({
      pin: formData.pin,
      confirmPin: formData.confirmPin,
    });

    if (!result.success) {
      setValidationError(result.error.issues[0]?.message || "PIN tidak valid");
      return;
    }

    onSubmitPin();
  };

  if (subStage === "create") {
    return (
      <form onSubmit={handleNextToConfirm} className="space-y-5">
        {/* Header Section */}
        <div>
          <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase block mb-1">
            LANGKAH 03 · KEAMANAN PIN
          </span>
          <h1 className="font-heading font-black text-2xl sm:text-3xl text-[#022f3a] mb-2">
            Buat PIN keamanan
          </h1>
          <p className="text-xs sm:text-sm text-[#7c9091] leading-relaxed">
            Buat PIN 6 digit untuk mengotorisasi aktivitas penting dan transaksi. Jangan gunakan
            tanggal lahir atau angka yang mudah ditebak.
          </p>
        </div>

        {/* Error message */}
        {(errorMessage || validationError) && (
          <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
            {errorMessage || validationError}
          </div>
        )}

        {/* Input PIN 6 Digit */}
        <div>
          <label htmlFor="pinCode" className="block text-[11px] font-bold text-[#49656a] uppercase tracking-wider mb-2">
            PIN 6 Digit
          </label>

          <div className="relative max-w-[320px] mx-auto">
            <input
              ref={pinInputRef}
              id="pinCode"
              type={showPin ? "text" : "password"}
              inputMode="numeric"
              maxLength={6}
              required
              autoFocus
              value={formData.pin}
              onChange={(e) => {
                const val = e.target.value.replace(/[^0-9]/g, "").slice(0, 6);
                setFormData((prev) => ({ ...prev, pin: val }));
                setValidationError(null);
              }}
              placeholder="••••••"
              className="w-full text-center text-2xl sm:text-3xl font-black font-sans tabular-nums tracking-[0.5em] py-3.5 pl-10 pr-12 rounded-2xl border border-[#dce8de] bg-[#fbfdf9] text-[#022f3a] outline-none focus:border-[#009339] focus:ring-4 focus:ring-[#7ed957]/20 transition-all shadow-inner placeholder:text-[#9aabab]"
            />
            {/* Eye toggle button inside input box (MU 2 & Login PIN pattern) */}
            <button
              type="button"
              onClick={() => setShowPin(!showPin)}
              aria-label={showPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 text-[#708488] hover:text-[#022f3a] rounded-lg transition-colors cursor-pointer"
            >
              {showPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          <p className="text-[10px] text-center text-[#899a9b] mt-2">
            Gunakan kombinasi 6 angka unik untuk otorisasi transaksi Anda.
          </p>
        </div>

        {/* CTA Lanjutkan ke Konfirmasi */}
        <div className="pt-4">
          <button
            type="submit"
            disabled={formData.pin.length !== 6}
            className="w-full py-3.5 px-6 rounded-xl bg-[#7ed957] text-[#022f3a] text-sm font-extrabold hover:bg-[#6ecb47] hover:shadow-lg hover:shadow-[#7ed957]/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-98 shadow-sm"
          >
            <span>Lanjutkan</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        </div>
      </form>
    );
  }

  // Sub-stage: Konfirmasi PIN
  return (
    <form onSubmit={handleConfirmSubmit} className="space-y-5">
      {/* Header Section */}
      <div>
        <button
          type="button"
          onClick={() => setSubStage("create")}
          className="text-xs font-bold text-[#627a7d] hover:text-[#022f3a] flex items-center gap-1.5 mb-3 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Ubah PIN</span>
        </button>
        <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase block mb-1">
          LANGKAH 03 · KONFIRMASI PIN
        </span>
        <h1 className="font-heading font-black text-2xl sm:text-3xl text-[#022f3a] mb-2">
          Konfirmasi PIN
        </h1>
        <p className="text-xs sm:text-sm text-[#7c9091] leading-relaxed">
          Masukkan ulang PIN 6 digit untuk memastikan tidak ada kesalahan pengetikan.
        </p>
      </div>

      {/* Error message */}
      {(errorMessage || validationError) && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {errorMessage || validationError}
        </div>
      )}

      {/* Input Ulangi PIN 6 Digit */}
      <div>
        <label htmlFor="confirmPinCode" className="block text-[11px] font-bold text-[#49656a] uppercase tracking-wider mb-2">
          Ulangi PIN 6 Digit
        </label>

        <div className="relative max-w-[320px] mx-auto">
          <input
            ref={confirmPinInputRef}
            id="confirmPinCode"
            type={showConfirmPin ? "text" : "password"}
            inputMode="numeric"
            maxLength={6}
            required
            autoFocus
            value={formData.confirmPin}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9]/g, "").slice(0, 6);
              setFormData((prev) => ({ ...prev, confirmPin: val }));
              setValidationError(null);
            }}
            placeholder="••••••"
            className="w-full text-center text-2xl sm:text-3xl font-black font-sans tabular-nums tracking-[0.5em] py-3.5 pl-10 pr-12 rounded-2xl border border-[#dce8de] bg-[#fbfdf9] text-[#022f3a] outline-none focus:border-[#009339] focus:ring-4 focus:ring-[#7ed957]/20 transition-all shadow-inner placeholder:text-[#9aabab]"
          />
          {/* Eye toggle button inside input box */}
          <button
            type="button"
            onClick={() => setShowConfirmPin(!showConfirmPin)}
            aria-label={showConfirmPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 text-[#708488] hover:text-[#022f3a] rounded-lg transition-colors cursor-pointer"
          >
            {showConfirmPin ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* CTA Konfirmasi PIN */}
      <div className="pt-4">
        <button
          type="submit"
          disabled={isLoading || formData.confirmPin.length !== 6}
          className="w-full py-3.5 px-6 rounded-xl bg-[#7ed957] text-[#022f3a] text-sm font-extrabold hover:bg-[#6ecb47] hover:shadow-lg hover:shadow-[#7ed957]/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-98 shadow-sm"
        >
          {isLoading ? (
            <UletLoader
              variant="inline"
              size="sm"
              tone="on-primary"
              label="Menyimpan PIN & Mengamankan Akun..."
            />
          ) : (
            <>
              <span>Konfirmasi PIN</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
