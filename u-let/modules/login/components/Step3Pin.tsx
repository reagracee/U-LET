"use client";

import React, { useEffect, useRef, useState } from "react";

interface Step3PinProps {
  pin: string;
  setPin: (val: string) => void;
  isDemoUser?: boolean;
  onSubmit: () => void;
  isLoading: boolean;
  errorMessage?: string;
  onForgotPin?: () => void;
}

export const Step3Pin: React.FC<Step3PinProps> = ({
  pin,
  setPin,
  isDemoUser = false,
  onSubmit,
  isLoading,
  errorMessage,
  onForgotPin,
}) => {
  const [showPin, setShowPin] = useState<boolean>(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const pinRef = useRef(pin);
  const isLoadingRef = useRef(isLoading);
  const setPinRef = useRef(setPin);
  const onSubmitRef = useRef(onSubmit);

  useEffect(() => {
    pinRef.current = pin;
  }, [pin]);
  useEffect(() => {
    isLoadingRef.current = isLoading;
  }, [isLoading]);
  useEffect(() => {
    setPinRef.current = setPin;
  }, [setPin]);
  useEffect(() => {
    onSubmitRef.current = onSubmit;
  }, [onSubmit]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isLoadingRef.current) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
      ) {
        return;
      }

      const current = pinRef.current;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        setLocalError(null);
        if (current.length < 6) {
          const next = current + e.key;
          pinRef.current = next;
          setPinRef.current(next);
        }
      } else if (e.key === "Backspace") {
        e.preventDefault();
        setLocalError(null);
        const next = current.slice(0, -1);
        pinRef.current = next;
        setPinRef.current(next);
      } else if (e.key === "Delete" || e.key === "Escape") {
        e.preventDefault();
        setLocalError(null);
        pinRef.current = "";
        setPinRef.current("");
      } else if (e.key === "Enter" && current.length === 6) {
        e.preventDefault();
        onSubmitRef.current();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const handlePinChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalError(null);
    const cleaned = e.target.value.replace(/\D/g, "").slice(0, 6);
    setPin(cleaned);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.length !== 6) {
      setLocalError("PIN harus terdiri dari tepat 6 angka.");
      return;
    }
    onSubmit();
  };

  return (
    <div className="w-full max-w-[430px] mx-auto">
      {/* Eyebrow & Headline */}
      <span className="inline-block text-[10px] tracking-[0.16em] font-extrabold uppercase text-[#009339] mb-1">
        PIN KEAMANAN
      </span>
      <h1 className="text-2xl md:text-[27px] font-bold text-[#022f3a] mb-2 font-display tracking-tight">
        Masukkan PIN keamanan
      </h1>
      <p className="text-xs text-[#7c9091] mb-6 leading-relaxed">
        Masukkan PIN 6 digit akunmu untuk melanjutkan. Jangan gunakan tanggal lahir atau angka yang mudah ditebak.
      </p>

      {/* Decorative center icon art */}
      <div className="w-20 h-20 mx-auto mb-6 rounded-3xl bg-gradient-to-tr from-[#009339] to-[#8be45b] text-white grid place-items-center shadow-lg shadow-[#009339]/20">
        <svg className="w-9 h-9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11z" />
          <path d="m9 12 2 2 4-4" />
        </svg>
      </div>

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

      {/* PIN Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-1.5">
          <label htmlFor="pinCode" className="block text-[11px] font-bold text-[#49656a]">
            PIN 6 digit
          </label>
          <div className="relative">
            <input
              id="pinCode"
              type={showPin ? "text" : "password"}
              inputMode="numeric"
              autoFocus
              autoComplete="current-password"
              maxLength={6}
              pattern="[0-9]{6}"
              value={pin}
              onChange={handlePinChange}
              placeholder="••••••"
              required
              className="w-full tracking-[0.5em] text-center text-2xl font-bold py-3.5 px-12 rounded-xl border border-[#dce8de] focus:border-[#80c98d] focus:ring-2 focus:ring-[#7ed957]/20 bg-[#fbfdf9] text-[#022f3a] outline-none transition-all placeholder:text-[#9aabab]"
            />
            {/* Eye toggle button */}
            <button
              type="button"
              onClick={() => setShowPin(!showPin)}
              aria-label={showPin ? "Sembunyikan PIN" : "Tampilkan PIN"}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 p-1.5 text-[#708488] hover:text-[#022f3a] rounded-lg transition-colors"
            >
              {showPin ? (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 3l18 18" />
                  <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                  <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7a16 16 0 0 1-3.1 3.8" />
                  <path d="M6.2 6.2C3.5 8 2 12 2 12s3.5 7 10 7a10.5 10.5 0 0 0 4-.8" />
                </svg>
              ) : (
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              )}
            </button>
          </div>
          <p className="text-[10px] text-[#899a9b] text-center">
            {isDemoUser ? (
              <>
                Untuk akun demo gunakan PIN: <strong>123456</strong>
              </>
            ) : (
              "Masukkan PIN 6 digit yang Anda buat saat registrasi."
            )}
          </p>
        </div>

        {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading || pin.length !== 6}
          className="w-full py-3 px-4 rounded-xl font-bold text-xs bg-[#7ed957] hover:bg-[#72c74e] text-[#022f3a] shadow-md shadow-[#7ed957]/25 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed hover:-translate-y-0.5 active:translate-y-0"
        >
          {isLoading ? (
            <span className="inline-flex items-center gap-2">
              <svg className="animate-spin h-4 w-4 text-[#022f3a]" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Memverifikasi PIN...
            </span>
          ) : (
            <>
              <span>Masuk ke U-LET</span>
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </>
          )}
        </button>

        {/* Lupa PIN */}
        <div className="text-center pt-2">
          <button
            type="button"
            onClick={onForgotPin}
            className="text-xs text-[#009339] font-bold hover:underline focus:outline-none"
          >
            Lupa PIN?
          </button>
        </div>
      </form>
    </div>
  );
};

export default Step3Pin;
