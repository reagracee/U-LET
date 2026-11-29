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

  // Inisialisasi atau dapatkan deviceId stabil dari localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      let savedDeviceId = localStorage.getItem("u_let_device_id");
      if (!savedDeviceId) {
        savedDeviceId = `dev_${Math.random().toString(36).slice(2, 11)}_${Date.now()}`;
        localStorage.setItem("u_let_device_id", savedDeviceId);
      }
      setDeviceId(savedDeviceId);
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
          identifier: googleSelected ? "demo@ulet.id" : nomorHp,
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
    showToast("Fitur reset PIN: Silakan gunakan kode OTP untuk verifikasi pemulihan.");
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
    </div>
  );
};

export default LoginContainer;
