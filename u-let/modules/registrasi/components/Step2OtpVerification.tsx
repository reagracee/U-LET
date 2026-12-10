"use client";

import React, { useState, useEffect } from "react";
import { ArrowRight, RefreshCw, Edit3 } from "lucide-react";
import { UletLoader } from "@/components/brand";
import { Step2OtpSchema } from "../schemas/registrasi.schema";
import { RegistrationFormData } from "../types";
import { formatNomorHp } from "../services/registrasi.service";

interface Step2OtpVerificationProps {
  formData: RegistrationFormData;
  setFormData: React.Dispatch<React.SetStateAction<RegistrationFormData>>;
  onVerify: () => void;
  onResendOtp: () => void;
  onChangeContact: () => void;
  isLoading: boolean;
  errorMessage?: string | null;
  debugOtp?: string;
}

export default function Step2OtpVerification({
  formData,
  setFormData,
  onVerify,
  onResendOtp,
  onChangeContact,
  isLoading,
  errorMessage,
  debugOtp,
}: Step2OtpVerificationProps) {
  const [countdown, setCountdown] = useState(60);
  const [validationError, setValidationError] = useState<string | null>(null);

  // Countdown timer untuk tombol Kirim Ulang OTP
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const handleResend = () => {
    if (countdown === 0 && !isLoading) {
      onResendOtp();
      setCountdown(60);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    const result = Step2OtpSchema.safeParse({ otpCode: formData.otpCode });
    if (!result.success) {
      setValidationError(result.error.issues[0]?.message || "Kode OTP tidak valid");
      return;
    }

    onVerify();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Header Section */}
      <div>
        <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase block mb-1">
          LANGKAH 02 · VERIFIKASI OTP
        </span>
        <h1 className="font-heading font-black text-2xl sm:text-3xl text-[#022f3a] mb-2">
          Masukkan kode OTP
        </h1>
        <p className="text-xs sm:text-sm text-[#7c9091] leading-relaxed">
          Kami mengirim 6 digit kode ke{" "}
          <strong className="text-[#022f3a] font-bold">
            {formatNomorHp(formData.nomorHp)}
          </strong>{" "}
          via{" "}
          <strong className="text-[#009339] font-bold capitalize">
            {formData.kanalPengiriman}
          </strong>.
        </p>
      </div>

      {/* Debug notice for testing/evaluation */}
      {debugOtp && (
        <div className="p-3 rounded-xl bg-[#eef8eb] border border-[#c4e5b9] text-[#1c643b] text-xs flex items-center justify-between">
          <span>
            Kode simulasi OTP Anda: <strong className="font-mono text-sm tracking-widest">{debugOtp}</strong>
          </span>
          <button
            type="button"
            onClick={() => setFormData((prev) => ({ ...prev, otpCode: debugOtp }))}
            className="text-[11px] font-extrabold bg-[#009339] text-white px-2.5 py-1 rounded-lg hover:bg-[#007b30] transition-colors"
          >
            Gunakan
          </button>
        </div>
      )}

      {/* Error messages */}
      {(errorMessage || validationError) && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {errorMessage || validationError}
        </div>
      )}

      {/* Form Input OTP 6 Digit */}
      <div>
        <label className="block text-[11px] font-extrabold text-[#49656a] uppercase tracking-wider mb-2 text-center">
          Kode Verifikasi 6 Digit
        </label>
        <div className="max-w-[280px] mx-auto">
          <input
            type="text"
            inputMode="numeric"
            maxLength={6}
            required
            autoFocus
            value={formData.otpCode}
            onChange={(e) => {
              const val = e.target.value.replace(/[^0-9]/g, "").slice(0, 6);
              setFormData((prev) => ({ ...prev, otpCode: val }));
              setValidationError(null);
            }}
            placeholder="······"
            className="w-full text-center text-3xl font-black font-mono tracking-[0.5em] px-4 py-3.5 rounded-2xl border border-[#dce8de] bg-[#fbfdf9] text-[#022f3a] outline-none focus:border-[#009339] focus:ring-4 focus:ring-[#7ed957]/20 transition-all shadow-inner"
          />
        </div>
      </div>

      {/* Resend OTP & Change Contact actions */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-[#718589]">
        <div className="flex items-center gap-1.5">
          <span>Tidak menerima kode?</span>
          <button
            type="button"
            disabled={countdown > 0 || isLoading}
            onClick={handleResend}
            className={`font-extrabold flex items-center gap-1 transition-colors ${
              countdown > 0
                ? "text-[#a0afb0] cursor-not-allowed"
                : "text-[#009339] hover:underline cursor-pointer"
            }`}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            {countdown > 0 ? `Kirim ulang (${countdown}s)` : "Kirim ulang kode"}
          </button>
        </div>

        <button
          type="button"
          onClick={onChangeContact}
          className="text-[#577074] hover:text-[#022f3a] font-bold flex items-center gap-1 transition-colors cursor-pointer"
        >
          <Edit3 className="w-3.5 h-3.5" />
          <span>Ubah nomor / email</span>
        </button>
      </div>

      {/* CTA: Verifikasi Kode */}
      <div className="pt-4">
        <button
          type="submit"
          disabled={isLoading || formData.otpCode.length !== 6}
          className="w-full py-3.5 px-6 rounded-xl bg-[#7ed957] text-[#022f3a] text-sm font-extrabold hover:bg-[#6ecb47] hover:shadow-lg hover:shadow-[#7ed957]/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-98 shadow-sm"
        >
          {isLoading ? (
            <UletLoader
              variant="inline"
              size="sm"
              tone="on-primary"
              label="Memverifikasi Kode..."
            />
          ) : (
            <>
              <span>Verifikasi kode</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
