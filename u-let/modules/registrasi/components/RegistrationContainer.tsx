"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, CheckCircle2 } from "lucide-react";
import RegistrationAside from "./RegistrationAside";
import RegistrationStepper from "./RegistrationStepper";
import Step1DataDiri from "./Step1DataDiri";
import Step2OtpVerification from "./Step2OtpVerification";
import Step3PinCreate from "./Step3PinCreate";
import Step4EKycChoice from "./Step4EKycChoice";
import { RegistrationStep, RegistrationFormData } from "../types";

export default function RegistrationContainer() {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState<RegistrationStep>("data-diri");
  const [formData, setFormData] = useState<RegistrationFormData>({
    nama: "",
    nomorHp: "",
    email: "",
    kanalPengiriman: "whatsapp",
    password: "",
    persetujuan: false,
    otpCode: "",
    otpVerified: false,
    pin: "",
    confirmPin: "",
    kycChoice: "now",
    userId: undefined,
  });

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [debugOtp, setDebugOtp] = useState<string | undefined>(undefined);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  // Navigasi tombol 'Kembali' pada bagian kiri atas panel
  const handleBack = () => {
    setErrorMessage(null);
    if (currentStep === "data-diri") {
      router.push("/");
    } else if (currentStep === "otp") {
      setCurrentStep("data-diri");
    } else if (currentStep === "pin") {
      setCurrentStep("otp");
    } else if (currentStep === "ekyc") {
      setCurrentStep("pin");
    }
  };

  // 1. Eksekusi Step 1: Kirim data diri & buat OTP
  const handleStep1Submit = async () => {
    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/registrasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "start-registration",
          nama: formData.nama,
          nomorHp: formData.nomorHp,
          email: formData.email,
          kanalPengiriman: formData.kanalPengiriman,
          password: formData.password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memproses data pendaftaran");
      }

      setFormData((prev) => ({
        ...prev,
        userId: data.userId,
      }));
      setDebugOtp(data.debugOtp);
      setCurrentStep("otp");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // 2. Eksekusi Step 2: Verifikasi OTP
  const handleStep2Verify = async () => {
    if (!formData.userId) {
      setErrorMessage("Data sesi pendaftaran tidak ditemukan. Silakan mulai kembali.");
      setCurrentStep("data-diri");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/registrasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify-otp",
          userId: formData.userId,
          otpCode: formData.otpCode,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Kode OTP tidak valid");
      }

      setFormData((prev) => ({ ...prev, otpVerified: true }));
      setCurrentStep("pin");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan verifikasi";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // Kirim ulang OTP
  const handleResendOtp = async () => {
    if (!formData.userId) return;

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/registrasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "resend-otp",
          userId: formData.userId,
          kanalPengiriman: formData.kanalPengiriman,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal mengirim ulang OTP");
      }

      setDebugOtp(data.debugOtp);
      setSuccessToast("Kode OTP baru telah berhasil dikirim!");
      setTimeout(() => setSuccessToast(null), 3500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal mengirim ulang OTP";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Eksekusi Step 3: Simpan PIN & Password
  const handleStep3SubmitPin = async () => {
    if (!formData.userId) {
      setErrorMessage("Sesi pendaftaran tidak ditemukan. Silakan kembali ke langkah awal.");
      setCurrentStep("data-diri");
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/registrasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "set-pin",
          userId: formData.userId,
          pin: formData.pin,
          password: formData.password,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal menyimpan PIN keamanan");
      }

      // Simpan sesi user sementara jika PIN berhasil disimpan
      if (typeof window !== "undefined" && data.user) {
        localStorage.setItem("u_let_user", JSON.stringify(data.user));
      }

      setCurrentStep("ekyc");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal mengonfirmasi PIN";
      setErrorMessage(msg);
    } finally {
      setIsLoading(false);
    }
  };

  // 4. Eksekusi Step 4: Pilihan e-KYC
  const handleStep4ChooseKyc = async (choice: "now" | "later") => {
    if (!formData.userId) {
      window.location.href = "/dashboard";
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/registrasi", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update-kyc",
          userId: formData.userId,
          choice,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Gagal memperbarui status e-KYC");
      }

      // Simpan data lengkap user yang baru terdaftar ke localStorage
      const userSession = {
        id: data.user?.id || formData.userId,
        nama: formData.nama,
        email: formData.email,
        nomor_hp: formData.nomorHp,
        status_verifikasi: true,
        status_kyc: false,
        limit_transaksi: 2000000,
      };

      if (typeof window !== "undefined") {
        localStorage.setItem("u_let_user", JSON.stringify(userSession));
      }

      setSuccessToast(
        choice === "now"
          ? "Menyiapkan verifikasi identitas... Mengalihkan ke panduan KTP."
          : "Akun berhasil dibuat! Mengalihkan ke Dashboard..."
      );

      setTimeout(() => {
        window.location.href = choice === "now" ? "/verifikasi-ktp" : "/dashboard";
      }, 1200);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Gagal memproses e-KYC";
      setErrorMessage(msg);
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#edf5e8] via-[#f5f8f3] to-[#eaf2e7] p-3 sm:p-6 lg:p-10 flex items-center justify-center">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-2xl bg-[#063c43] text-white text-xs sm:text-sm font-bold shadow-2xl flex items-center gap-2.5 animate-in slide-in-from-top-4 border border-[#7ed957]/30">
          <CheckCircle2 className="w-4 h-4 text-[#7ed957]" />
          <span>{successToast}</span>
        </div>
      )}

      {/* Main Split-Screen Container */}
      <div className="w-full max-w-[1120px] min-h-[640px] bg-white rounded-3xl border border-[#e2ece1] shadow-2xl shadow-[#022f3a]/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12">
        {/* Panel Kiri (Branding): 5 Kolom pada Desktop */}
        <div className="lg:col-span-5 flex">
          <RegistrationAside />
        </div>

        {/* Panel Kanan (Form Registrasi): 7 Kolom pada Desktop */}
        <div className="lg:col-span-7 p-6 sm:p-10 lg:p-14 flex flex-col justify-center relative">
          {/* Tombol Kembali pada bagian atas panel */}
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={handleBack}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#6a8083] hover:text-[#022f3a] transition-colors p-1 rounded-lg hover:bg-[#f2f7f0] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>{currentStep === "data-diri" ? "Kembali ke Beranda" : "Kembali"}</span>
            </button>

            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#899c9e]">
              REGISTRASI AKUN U-LET
            </span>
          </div>

          {/* Stepper Registrasi 4 Langkah */}
          <RegistrationStepper currentStep={currentStep} />

          {/* Konten Form Sesuai Step */}
          <div className="w-full max-w-[440px] mx-auto">
            {currentStep === "data-diri" && (
              <Step1DataDiri
                formData={formData}
                setFormData={setFormData}
                onNext={handleStep1Submit}
                isLoading={isLoading}
                errorMessage={errorMessage}
                onGoToLogin={() => router.push("/login")}
              />
            )}

            {currentStep === "otp" && (
              <Step2OtpVerification
                formData={formData}
                setFormData={setFormData}
                onVerify={handleStep2Verify}
                onResendOtp={handleResendOtp}
                onChangeContact={() => setCurrentStep("data-diri")}
                isLoading={isLoading}
                errorMessage={errorMessage}
                debugOtp={debugOtp}
              />
            )}

            {currentStep === "pin" && (
              <Step3PinCreate
                formData={formData}
                setFormData={setFormData}
                onSubmitPin={handleStep3SubmitPin}
                isLoading={isLoading}
                errorMessage={errorMessage}
              />
            )}

            {currentStep === "ekyc" && (
              <Step4EKycChoice
                onChooseKyc={handleStep4ChooseKyc}
                isLoading={isLoading}
                errorMessage={errorMessage}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
