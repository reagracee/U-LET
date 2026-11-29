"use client";

import React, { useState } from "react";
import Link from "next/link";
import { OtpChannel } from "../types";

interface Step1MasukProps {
  nomorHp: string;
  setNomorHp: (val: string) => void;
  otpChannel: OtpChannel;
  setOtpChannel: (val: OtpChannel) => void;
  googleSelected: boolean;
  setGoogleSelected: (val: boolean) => void;
  onSubmit: (e: React.FormEvent) => void;
  isLoading: boolean;
  errorMessage?: string;
}

export const Step1Masuk: React.FC<Step1MasukProps> = ({
  nomorHp,
  setNomorHp,
  otpChannel,
  setOtpChannel,
  googleSelected,
  setGoogleSelected,
  onSubmit,
  isLoading,
  errorMessage,
}) => {
  const [localError, setLocalError] = useState<string | null>(null);

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalError(null);
    let val = e.target.value.replace(/\D/g, "");
    if (val.startsWith("62")) {
      val = val.slice(2);
    } else if (val.startsWith("0")) {
      val = val.slice(1);
    }
    setNomorHp(val.slice(0, 13));
  };

  const handleToggleGoogle = () => {
    const nextVal = !googleSelected;
    setGoogleSelected(nextVal);
    if (nextVal) {
      setNomorHp("81291998087");
    }
  };

  const handleSubmitInternal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!googleSelected && (!nomorHp || nomorHp.length < 9)) {
      setLocalError("Masukkan nomor HP aktif minimal 9 digit setelah kode negara +62.");
      return;
    }
    onSubmit(e);
  };

  return (
    <div className="w-full max-w-[430px] mx-auto">
      {/* Header Section */}
      <h1 className="text-2xl md:text-[27px] font-bold text-[#022f3a] mb-2 font-display tracking-tight">
        Selamat datang kembali!
      </h1>
      <p className="text-xs text-[#7c9091] mb-6 leading-relaxed">
        Masuk untuk melihat seluruh sumber dan aktivitas keuanganmu.
      </p>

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

      {/* Form */}
      <form onSubmit={handleSubmitInternal} className="space-y-4">
        {/* Nomor HP */}
        <div className="space-y-1.5">
          <label htmlFor="loginPhone" className="block text-[11px] font-bold text-[#49656a]">
            Nomor HP
          </label>
          <div className="flex items-center border border-[#dce8de] focus-within:border-[#80c98d] focus-within:ring-2 focus-within:ring-[#7ed957]/20 rounded-xl bg-[#fbfdf9] overflow-hidden transition-all">
            <span className="px-3.5 py-3 text-xs font-semibold text-[#708488] border-r border-[#e5ece5] bg-[#f4f7f2]">
              +62
            </span>
            <input
              id="loginPhone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              value={nomorHp}
              onChange={handlePhoneChange}
              placeholder="812 3456 7890"
              maxLength={14}
              required
              className="w-full px-3.5 py-3 text-xs text-[#022f3a] bg-transparent outline-none placeholder:text-[#9aabab]"
            />
          </div>
          <p className="text-[10px] text-[#899a9b]">
            Contoh: 81291998087 (Akun Demo)
          </p>
        </div>

        {/* Kirim OTP melalui */}
        <div className="space-y-1.5">
          <label htmlFor="loginOtpChannel" className="block text-[11px] font-bold text-[#49656a]">
            Kirim OTP melalui
          </label>
          <div className="relative">
            <select
              id="loginOtpChannel"
              value={otpChannel}
              onChange={(e) => setOtpChannel(e.target.value as OtpChannel)}
              className="w-full appearance-none border border-[#dce8de] focus:border-[#80c98d] focus:ring-2 focus:ring-[#7ed957]/20 rounded-xl bg-[#fbfdf9] px-3.5 py-3 text-xs text-[#022f3a] outline-none transition-all cursor-pointer"
            >
              <option value="WhatsApp">WhatsApp</option>
              <option value="SMS">SMS</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3.5 text-[#708488]">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 py-3 px-4 rounded-xl font-bold text-xs bg-[#7ed957] hover:bg-[#72c74e] text-[#022f3a] shadow-md shadow-[#7ed957]/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
        >
          {isLoading ? (
            <span className="inline-flex items-center gap-2">
              <svg className="animate-spin h-4 w-4 text-[#022f3a]" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Memeriksa Akun...
            </span>
          ) : (
            <>
              <span>Lanjut dengan nomor HP</span>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </>
          )}
        </button>

        {/* Divider ATAU */}
        <div className="flex items-center gap-3 my-4 text-[10px] font-semibold text-[#9aabab]">
          <span className="h-[1px] bg-[#e6eee6] flex-1" />
          <span>ATAU</span>
          <span className="h-[1px] bg-[#e6eee6] flex-1" />
        </div>

        {/* Google Card */}
        <button
          type="button"
          onClick={handleToggleGoogle}
          aria-pressed={googleSelected}
          className={`w-full p-3.5 rounded-2xl border text-left flex items-center gap-3 transition-all ${
            googleSelected
              ? "border-[#7ed957] bg-[#f2faed] ring-2 ring-[#7ed957]/20 shadow-sm"
              : "border-[#e0eae1] bg-[#fbfdf9] hover:border-[#b9dcae] hover:bg-white"
          }`}
        >
          <div className="w-9 h-9 rounded-xl bg-white border border-[#e5ece5] grid place-items-center flex-shrink-0 shadow-xs">
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path
                fill="#4285F4"
                d="M21.35 12.04c0-.79-.07-1.54-.19-2.27H12v4.51h5.35c-.23 1.25-.94 2.31-2 3.02v2.51h3.24c1.89-1.74 2.98-4.3 2.98-7.77z"
              />
              <path
                fill="#34A853"
                d="M12 21.6c2.59 0 4.77-.86 6.36-2.33l-3.24-2.51c-.86.58-1.96.93-3.12.93-2.4 0-4.44-1.62-5.16-3.8H3.48v2.6C5.08 19.64 8.28 21.6 12 21.6z"
              />
              <path
                fill="#FBBC05"
                d="M6.84 13.89c-.18-.54-.29-1.12-.29-1.71 0-.59.11-1.17.29-1.71V7.87H3.48A9.61 9.61 0 002.4 12.18c0 1.55.37 3.02 1.08 4.31l3.36-2.6z"
              />
              <path
                fill="#EA4335"
                d="M12 6.64c1.41 0 2.68.49 3.68 1.44l2.76-2.76C16.76 3.73 14.58 2.8 12 2.8 8.28 2.8 5.08 4.76 3.48 7.87l3.36 2.6c.72-2.18 2.76-3.8 5.16-3.8z"
              />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <b className="block text-xs font-bold text-[#022f3a]">Masuk dengan Google</b>
            <small className="block text-[10px] text-[#89999a] truncate">
              {googleSelected ? "demo@ulet.id (Akun demo terpilih)" : "Gunakan akun Google yang terdaftar"}
            </small>
          </div>
          {googleSelected && (
            <span className="w-5 h-5 rounded-full bg-[#7ed957] text-[#022f3a] grid place-items-center text-xs font-bold">
              ✓
            </span>
          )}
        </button>

        {/* Footer Link: Belum punya akun? Daftar sekarang */}
        <p className="text-center text-xs text-[#869698] pt-2">
          Belum punya akun?{" "}
          <Link
            href="/registrasi"
            className="font-bold text-[#009339] hover:underline"
          >
            Daftar sekarang
          </Link>
        </p>
      </form>
    </div>
  );
};

export default Step1Masuk;
