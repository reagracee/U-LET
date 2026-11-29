"use client";

import React, { useState, useEffect } from "react";

interface Step2OtpProps {
  nomorHp: string;
  otpChannel: string;
  otpCode: string;
  setOtpCode: (val: string) => void;
  debugOtp?: string;
  onVerify: () => void;
  onResend: () => void;
  onChangeNumber: () => void;
  isLoading: boolean;
  errorMessage?: string;
}

export const Step2Otp: React.FC<Step2OtpProps> = ({
  nomorHp,
  otpChannel,
  otpCode,
  setOtpCode,
  debugOtp,
  onVerify,
  onResend,
  onChangeNumber,
  isLoading,
  errorMessage,
}) => {
  const [countdown, setCountdown] = useState<number>(60);
  const [localError, setLocalError] = useState<string | null>(null);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => {
      setCountdown((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleOtpChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalError(null);
    const cleaned = e.target.value.replace(/\D/g, "").slice(0, 6);
    setOtpCode(cleaned);
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setLocalError("Masukkan kode OTP lengkap sebanyak 6 digit.");
      return;
    }
    onVerify();
  };

  const handleResendClick = () => {
    if (countdown > 0) return;
    setCountdown(60);
    setLocalError(null);
    onResend();
  };

  return (
    <div className="w-full max-w-[430px] mx-auto">
      {/* Eyebrow & Headline */}
      <span className="inline-block text-[10px] tracking-[0.16em] font-extrabold uppercase text-[#009339] mb-1">
        VERIFIKASI OTP
      </span>
      <h1 className="text-2xl md:text-[27px] font-bold text-[#022f3a] mb-2 font-display tracking-tight">
        Masukkan kode OTP
      </h1>
      <p className="text-xs text-[#7c9091] mb-4 leading-relaxed">
        Kami mengirim 6 digit kode ke{" "}
        <strong className="text-[#022f3a]">
          {nomorHp
            ? nomorHp.startsWith("+")
              ? nomorHp
              : `+62${nomorHp.replace(/^0/, "")}`
            : "nomor HP Anda"}
        </strong>{" "}
        melalui kanal <span className="font-semibold">{otpChannel}</span>.
      </p>

      {/* Simulasi kode OTP dinamis setiap login */}
      {debugOtp && (
        <div className="mb-5 p-3 rounded-xl bg-[#eef8eb] border border-[#c4e5b9] text-[#1c643b] text-xs flex items-center justify-between">
          <span>
            Kode simulasi OTP Anda:{" "}
            <strong className="tabular-nums text-sm tracking-widest font-bold">{debugOtp}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              setLocalError(null);
              setOtpCode(debugOtp);
            }}
            className="text-[11px] font-extrabold bg-[#009339] text-white px-2.5 py-1 rounded-lg hover:bg-[#007b30] transition-colors cursor-pointer"
          >
            Gunakan
          </button>
        </div>
      )}

      {/* Error Banner */}
      {(errorMessage || localError) && (
        <div
          role="alert"
          className="mb-5 p-3 rounded-xl bg-[#fff0ef] border border-[#f5c2bf] text-[#b5423d] text-xs font-medium leading-relaxed flex items-start gap-2 animate-fadeIn"
        >
          <svg className="w-4 h-4 flex-shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
          <span>{errorMessage || localError}</span>
        </div>
      )}

      {/* OTP Form */}
      <form onSubmit={handleVerifySubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label htmlFor="otpCode" className="block text-[11px] font-bold text-[#49656a]">
            Kode verifikasi 6 digit
          </label>
          <input
            id="otpCode"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            pattern="[0-9]{6}"
            value={otpCode}
            onChange={handleOtpChange}
            placeholder="••••••"
            required
            className="w-full tracking-[0.55em] text-center text-2xl font-bold py-3.5 px-4 rounded-xl border border-[#dce8de] focus:border-[#80c98d] focus:ring-2 focus:ring-[#7ed957]/20 bg-[#fbfdf9] text-[#022f3a] outline-none transition-all placeholder:text-[#9aabab]"
          />
        </div>

        {/* Resend Action */}
        <div className="flex items-center justify-between text-xs pt-1">
          <span className="text-[#71858a]">Tidak menerima kode?</span>
          {countdown > 0 ? (
            <span className="text-[#71858a] font-medium text-xs">
              Kirim ulang dalam <span className="font-bold text-[#022f3a]">{countdown}d</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={handleResendClick}
              className="text-[#009339] font-bold text-xs hover:underline focus:outline-none"
            >
              Kirim ulang kode
            </button>
          )}
        </div>

        {/* Verify Button */}
        <button
          type="submit"
          disabled={isLoading || otpCode.length !== 6}
          className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-[#7ed957] hover:bg-[#72c74e] text-[#022f3a] shadow-md shadow-[#7ed957]/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
        >
          {isLoading ? (
            <span className="inline-flex items-center gap-2">
              <svg className="animate-spin h-4 w-4 text-[#022f3a]" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Memverifikasi...
            </span>
          ) : (
            <>
              <span>Verifikasi kode</span>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </>
          )}
        </button>

        {/* Secondary: Ubah nomor / email */}
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={onChangeNumber}
            className="text-xs text-[#009339] font-bold hover:underline focus:outline-none"
          >
            Ubah nomor / email
          </button>
        </div>
      </form>
    </div>
  );
};

export default Step2Otp;
