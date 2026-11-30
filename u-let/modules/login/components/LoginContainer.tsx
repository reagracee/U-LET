"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import LoginAside from "./LoginAside";
import Step1Masuk from "./Step1Masuk";
import Step2Otp from "./Step2Otp";
import Step3Pin from "./Step3Pin";
import { LoginStep, OtpChannel } from "../types";

export const LoginContainer: React.FC = () => {
  const router = useRouter();

  const [step, setStep] = useState<LoginStep>("step1-identifier");
  const [nomorHp, setNomorHp] = useState<string>("81291998087");
  const [otpChannel, setOtpChannel] = useState<OtpChannel>("WhatsApp");
  const [googleSelected, setGoogleSelected] = useState<boolean>(false);
  const [googleEmail, setGoogleEmail] = useState<string>("demo@ulet.id");
  const [userId, setUserId] = useState<string>("");
  const [displayPhone, setDisplayPhone] = useState<string>("");
  const [debugOtp, setDebugOtp] = useState<string | undefined>(undefined);
  const [isDemoUser, setIsDemoUser] = useState<boolean>(false);
  const [otpCode, setOtpCode] = useState<string>("");
  const [pin, setPin] = useState<string>("");
  const [deviceId, setDeviceId] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | undefined>(undefined);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // State Modal Lupa PIN / Pemulihan Akun
  const [isForgotModalOpen, setIsForgotModalOpen] = useState<boolean>(false);
  const [recoveryCode, setRecoveryCode] = useState<string>("");
  const [inputRecoveryCode, setInputRecoveryCode] = useState<string>("");
  const [newResetPin, setNewResetPin] = useState<string>("");
  const [confirmResetPin, setConfirmResetPin] = useState<string>("");
  const [forgotStep, setForgotStep] = useState<"choose" | "code" | "reset">("choose");
  const [forgotError, setForgotError] = useState<string | null>(null);

  // Inisialisasi atau dapatkan deviceId stabil dan prefill email dari localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      let savedDeviceId = localStorage.getItem("u_let_device_id");
      if (!savedDeviceId) {
        savedDeviceId = `dev_${Math.random().toString(36).slice(2, 11)}_${Date.now()}`;
        localStorage.setItem("u_let_device_id", savedDeviceId);
      }
      setDeviceId(savedDeviceId);

      // Cek apakah ada email registrasi sebelumnya
      const regEmail = localStorage.getItem("u_let_registered_email");
      if (regEmail) setGoogleEmail(regEmail);
    }
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  // Navigasi Kembali
  const handleBack = () => {
    setErrorMessage(undefined);
    if (step === "step3-pin") {
      setStep("step2-otp");
    } else if (step === "step2-otp") {
      setStep("step1-identifier");
    } else {
      router.push("/");
    }
  };

  // Step 1: Submit Identifier
  const handleStep1Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(undefined);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "check-identifier",
          identifier: googleSelected ? googleEmail : nomorHp,
          otpChannel,
          deviceId: deviceId || "web-client",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal memverifikasi akun.");
      }

      setUserId(data.data.userId);
      setDisplayPhone(data.data.nomorHp || nomorHp);
      setDebugOtp(data.data.debugOtp);
      setIsDemoUser(Boolean(data.data.isDemoUser));
      setOtpCode("");
      setPin("");
      showToast(`Kode OTP dikirim via ${otpChannel}`);
      setStep("step2-otp");
    } catch (err: any) {
      setErrorMessage(err.message || "Terjadi kesalahan saat memeriksa akun.");
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async () => {
    setIsLoading(true);
    setErrorMessage(undefined);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify-otp",
          userId,
          otpCode,
          deviceId: deviceId || "web-client",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Kode OTP tidak valid.");
      }

      showToast("OTP Berhasil Diverifikasi");
      setStep("step3-pin");
    } catch (err: any) {
      setErrorMessage(err.message || "Verifikasi kode OTP gagal.");
    } finally {
      setIsLoading(false);
    }
  };

  // Step 2: Resend OTP
  const handleResendOtp = async () => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "resend-otp",
          userId,
          otpChannel,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal mengirim ulang kode OTP.");
      }

      if (data.data?.debugOtp) {
        setDebugOtp(data.data.debugOtp);
      }
      showToast(`Kode OTP baru telah dikirim via ${otpChannel}`);
    } catch (err: any) {
      setErrorMessage(err.message || "Gagal mengirim ulang kode.");
    }
  };

  // Step 3: Verify PIN & Finalize Login
  const handleVerifyPin = async () => {
    setIsLoading(true);
    setErrorMessage(undefined);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify-pin",
          userId,
          pin,
          deviceId: deviceId || "web-client",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "PIN tidak sesuai.");
      }

      showToast("Login Berhasil! Mengalihkan ke Dashboard...");

      // Simpan session token & data user
      if (typeof window !== "undefined") {
        if (data.data?.sessionToken) {
          localStorage.setItem("u_let_session", data.data.sessionToken);
        }
        if (data.data?.user) {
          localStorage.setItem("u_let_user", JSON.stringify(data.data.user));
        }
      }

      setTimeout(() => {
        router.push("/dashboard");
      }, 800);
    } catch (err: any) {
      setErrorMessage(err.message || "Verifikasi PIN gagal.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgotPin = () => {
    const code = Math.floor(100000 + Math.random() * 900000).toString();
    setRecoveryCode(code);
    setInputRecoveryCode(code);
    setForgotError(null);
    setForgotStep("choose");
    setIsForgotModalOpen(true);
  };

  const handleEmergencyLogin = async () => {
    if (!inputRecoveryCode || inputRecoveryCode !== recoveryCode) {
      setForgotError("Kode pemulihan tidak sesuai.");
      return;
    }
    setIsLoading(true);
    setForgotError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "emergency-login",
          userId,
          deviceId: deviceId || "web-client",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal masuk dengan kode pemulihan.");
      }

      showToast("Pemulihan Berhasil! Masuk ke Dashboard...");
      if (typeof window !== "undefined") {
        if (data.data?.sessionToken) {
          localStorage.setItem("u_let_session", data.data.sessionToken);
        }
        if (data.data?.user) {
          localStorage.setItem("u_let_user", JSON.stringify(data.data.user));
        }
      }

      setIsForgotModalOpen(false);
      setTimeout(() => {
        router.push("/dashboard");
      }, 700);
    } catch (err: any) {
      setForgotError(err.message || "Gagal login pemulihan.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newResetPin.length !== 6 || !/^\d{6}$/.test(newResetPin)) {
      setForgotError("PIN baru harus terdiri dari 6 angka.");
      return;
    }
    if (newResetPin !== confirmResetPin) {
      setForgotError("Konfirmasi PIN baru tidak cocok.");
      return;
    }

    setIsLoading(true);
    setForgotError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "reset-pin",
          userId,
          newPin: newResetPin,
          deviceId: deviceId || "web-client",
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || "Gagal menyetel ulang PIN.");
      }

      showToast("PIN Berhasil Diperbarui! Mengalihkan ke Dashboard...");
      if (typeof window !== "undefined") {
        if (data.data?.sessionToken) {
          localStorage.setItem("u_let_session", data.data.sessionToken);
        }
        if (data.data?.user) {
          localStorage.setItem("u_let_user", JSON.stringify(data.data.user));
        }
      }

      setIsForgotModalOpen(false);
      setTimeout(() => {
        router.push("/dashboard");
      }, 700);
    } catch (err: any) {
      setForgotError(err.message || "Gagal reset PIN.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-4 md:p-6 lg:p-8 bg-[radial-gradient(circle_at_7%_90%,rgba(126,217,87,0.2),transparent_25%),radial-gradient(circle_at_95%_5%,rgba(66,134,150,0.12),transparent_24%),#f0f6ee] flex items-center justify-center">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-[#073f43] text-white text-xs font-bold shadow-xl border border-white/10 animate-bounce"
        >
          {toastMessage}
        </div>
      )}

      {/* Main Split Screen Container */}
      <div className="w-full max-w-[1100px] min-h-[580px] md:min-h-[640px] bg-white border border-[#e2ece1] rounded-[26px] overflow-hidden shadow-2xl shadow-[#022f3a]/10 grid grid-cols-1 md:grid-cols-[0.92fr_1.08fr]">
        {/* Left Panel: Branding */}
        <LoginAside />

        {/* Right Panel: Form Area */}
        <main className="relative p-6 sm:p-10 md:p-12 lg:p-14 flex flex-col justify-center">
          {/* Back Button */}
          <button
            type="button"
            onClick={handleBack}
            className="absolute top-6 left-6 sm:left-8 text-xs font-bold text-[#73888b] hover:text-[#022f3a] flex items-center gap-1.5 transition-colors group"
          >
            <span className="group-hover:-translate-x-0.5 transition-transform">←</span>
            <span>Kembali</span>
          </button>

          {/* Active Step Content */}
          <div className="mt-8 md:mt-0">
            {step === "step1-identifier" && (
              <Step1Masuk
                nomorHp={nomorHp}
                setNomorHp={setNomorHp}
                otpChannel={otpChannel}
                setOtpChannel={setOtpChannel}
                googleSelected={googleSelected}
                setGoogleSelected={setGoogleSelected}
                googleEmail={googleEmail}
                setGoogleEmail={setGoogleEmail}
                onSubmit={handleStep1Submit}
                isLoading={isLoading}
                errorMessage={errorMessage}
              />
            )}

            {step === "step2-otp" && (
              <Step2Otp
                nomorHp={displayPhone || nomorHp}
                otpChannel={otpChannel}
                otpCode={otpCode}
                setOtpCode={setOtpCode}
                debugOtp={debugOtp}
                onVerify={handleVerifyOtp}
                onResend={handleResendOtp}
                onChangeNumber={() => setStep("step1-identifier")}
                isLoading={isLoading}
                errorMessage={errorMessage}
              />
            )}

            {step === "step3-pin" && (
              <Step3Pin
                pin={pin}
                setPin={setPin}
                isDemoUser={isDemoUser}
                onSubmit={handleVerifyPin}
                isLoading={isLoading}
                errorMessage={errorMessage}
                onForgotPin={handleForgotPin}
              />
            )}
          </div>
        </main>
      </div>

      {/* Modal Bantuan Lupa PIN & Pemulihan Akun */}
      {isForgotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 backdrop-blur-xs p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-white rounded-3xl border border-[#dce8de] shadow-2xl p-6 sm:p-7 relative text-left">
            <button
              type="button"
              onClick={() => setIsForgotModalOpen(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-full bg-[#f4f7f2] hover:bg-[#e7eee4] text-[#6b7e80] flex items-center justify-center font-bold text-sm transition-colors"
            >
              ✕
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-[#edf8eb] text-[#009339] border border-[#d3ecd0] grid place-items-center shadow-xs flex-shrink-0">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
                  <path d="M7 11V7a5 5 0 0 1 10 0v4"/>
                </svg>
              </div>
              <div>
                <h3 className="font-heading font-extrabold text-lg text-[#022f3a]">
                  Bantuan Lupa PIN
                </h3>
                <p className="text-xs text-[#7c9091]">
                  Pilih cara untuk memulihkan akses akun Anda
                </p>
              </div>
            </div>

            {forgotError && (
              <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-600 text-xs font-semibold">
                {forgotError}
              </div>
            )}

            {/* Step: Choose Option */}
            {forgotStep === "choose" && (
              <div className="space-y-3 my-4">
                <button
                  type="button"
                  onClick={() => setForgotStep("code")}
                  className="w-full p-4 rounded-2xl border border-[#dce8de] hover:border-[#7ed957] bg-[#fbfdf9] hover:bg-[#f6fcf4] text-left transition-all shadow-xs flex items-center justify-between group"
                >
                  <div>
                    <strong className="block text-xs font-extrabold text-[#022f3a] mb-0.5">
                      1. Masuk Cepat dengan Kode Pemulihan
                    </strong>
                    <span className="text-[11px] text-[#71878a] leading-relaxed">
                      Gunakan kode darurat instan yang diberikan sistem untuk masuk tanpa PIN.
                    </span>
                  </div>
                  <span className="text-sm font-bold text-[#009339] group-hover:translate-x-1 transition-transform">→</span>
                </button>

                <button
                  type="button"
                  onClick={() => setForgotStep("reset")}
                  className="w-full p-4 rounded-2xl border border-[#dce8de] hover:border-[#7ed957] bg-[#fbfdf9] hover:bg-[#f6fcf4] text-left transition-all shadow-xs flex items-center justify-between group"
                >
                  <div>
                    <strong className="block text-xs font-extrabold text-[#022f3a] mb-0.5">
                      2. Buat PIN Baru Sekarang
                    </strong>
                    <span className="text-[11px] text-[#71878a] leading-relaxed">
                      Atur 6 digit PIN baru dan simpan langsung ke akun Anda.
                    </span>
                  </div>
                  <span className="text-sm font-bold text-[#009339] group-hover:translate-x-1 transition-transform">→</span>
                </button>
              </div>
            )}

            {/* Step: Emergency Code */}
            {forgotStep === "code" && (
              <div className="space-y-4 my-2">
                <div className="p-4 rounded-2xl bg-[#edf8eb] border border-[#d4eed0] text-center">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#009339] block mb-1">
                    Kode Masuk Darurat Khusus
                  </span>
                  <div className="text-3xl font-black font-mono tracking-widest text-[#022f3a]">
                    {recoveryCode}
                  </div>
                  <small className="text-[10px] text-[#617e69] block mt-1">
                    Kode ini aktif khusus untuk sesi pemulihan perangkat Anda
                  </small>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-bold text-[#49656a]">
                    Konfirmasi Kode Masuk Darurat
                  </label>
                  <input
                    type="text"
                    value={inputRecoveryCode}
                    onChange={(e) => setInputRecoveryCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="Masukkan 6 angka kode di atas"
                    className="w-full text-center tracking-[0.3em] font-mono font-bold text-lg py-2.5 px-3 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-[#022f3a] outline-none focus:border-[#009339]"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotStep("choose")}
                    className="flex-1 py-2.5 rounded-xl border border-[#dce8de] text-xs font-bold text-[#62777a]"
                  >
                    Kembali
                  </button>
                  <button
                    type="button"
                    disabled={isLoading || inputRecoveryCode.length !== 6}
                    onClick={handleEmergencyLogin}
                    className="flex-1 py-2.5 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-bold shadow-md shadow-[#7ed957]/20 disabled:opacity-40 transition-all"
                  >
                    {isLoading ? "Memproses..." : "Masuk Sekarang"}
                  </button>
                </div>
              </div>
            )}

            {/* Step: Reset New PIN */}
            {forgotStep === "reset" && (
              <form onSubmit={handleResetPinSubmit} className="space-y-3.5 my-2">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-[#49656a]">
                    PIN Baru (6 Digit)
                  </label>
                  <input
                    type="password"
                    maxLength={6}
                    value={newResetPin}
                    onChange={(e) => setNewResetPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="••••••"
                    required
                    className="w-full text-center tracking-[0.4em] font-bold text-xl py-2.5 px-3 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-[#022f3a] outline-none focus:border-[#009339]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-[#49656a]">
                    Ulangi PIN Baru
                  </label>
                  <input
                    type="password"
                    maxLength={6}
                    value={confirmResetPin}
                    onChange={(e) => setConfirmResetPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
                    placeholder="••••••"
                    required
                    className="w-full text-center tracking-[0.4em] font-bold text-xl py-2.5 px-3 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-[#022f3a] outline-none focus:border-[#009339]"
                  />
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setForgotStep("choose")}
                    className="flex-1 py-2.5 rounded-xl border border-[#dce8de] text-xs font-bold text-[#62777a]"
                  >
                    Kembali
                  </button>
                  <button
                    type="submit"
                    disabled={isLoading || newResetPin.length !== 6 || confirmResetPin.length !== 6}
                    className="flex-1 py-2.5 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-bold shadow-md shadow-[#7ed957]/20 disabled:opacity-40 transition-all"
                  >
                    {isLoading ? "Menyimpan..." : "Simpan & Masuk"}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LoginContainer;
