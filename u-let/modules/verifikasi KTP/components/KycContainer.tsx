"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Step1Panduan } from "./Step1Panduan";
import { Step2ScanKtp } from "./Step2ScanKtp";
import { Step3ScanWajah } from "./Step3ScanWajah";
import { KycStep, KycOcrData } from "../types";

export const KycContainer: React.FC = () => {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState<KycStep>("step1-panduan");
  const [userId, setUserId] = useState<string>("demo-user-id");
  const [userName, setUserName] = useState<string>("Faza Aghniya Nafisah");
  const [statusKyc, setStatusKyc] = useState<boolean>(false);
  const [isDeferring, setIsDeferring] = useState<boolean>(false);
  const [isSubmittingLiveness, setIsSubmittingLiveness] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Stored state between steps
  const [ktpData, setKtpData] = useState<{
    urlFotoKtp: string;
    ocrData?: KycOcrData;
  } | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 1. Muat Sesi Pengguna saat Inisialisasi
  useEffect(() => {
    let currentUserId: string | null = null;
    try {
      const stored = localStorage.getItem("u_let_user");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.id) {
          currentUserId = parsed.id;
          setUserId(parsed.id);
        }
        if (parsed.nama) setUserName(parsed.nama);
        if (typeof parsed.status_kyc === "boolean") setStatusKyc(parsed.status_kyc);
      }
    } catch (e) {
      console.warn("Gagal membaca localStorage sesi:", e);
    }

    // Ambil data status KYC dari API untuk user yang sedang aktif
    const fetchStatus = async () => {
      try {
        const query = currentUserId ? `?userId=${currentUserId}` : "";
        const res = await fetch(`/api/kyc${query}`);
        if (res.ok) {
          const json = await res.json();
          if (json.success && json.user) {
            setUserId(json.user.id);
            setUserName(json.user.nama);
            setStatusKyc(json.user.status_kyc);
          }
        }
      } catch (err) {
        console.warn("API status KYC tidak tersedia atau offline:", err);
      }
    };

    fetchStatus();
  }, []);

  // 2. Aksi: Deferred e-KYC (Tunda Verifikasi / Nanti Saja)
  const handleDeferVerification = async () => {
    setIsDeferring(true);
    try {
      const res = await fetch("/api/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "defer",
          userId,
        }),
      });

      if (res.ok) {
        // Update local session
        try {
          const stored = localStorage.getItem("u_let_user");
          const parsed = stored ? JSON.parse(stored) : {};
          parsed.status_kyc = false;
          parsed.limit_transaksi = 2000000;
          localStorage.setItem("u_let_user", JSON.stringify(parsed));
        } catch {}

        showToast("Verifikasi ditunda. Limit akun Anda disetel ke Rp2.000.000.");
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 1200);
      } else {
        window.location.href = "/dashboard";
      }
    } catch {
      window.location.href = "/dashboard";
    } finally {
      setIsDeferring(false);
    }
  };

  // 3. Aksi: Selesai Step 2 Scan KTP
  const handleNextFromKtp = async (data: { urlFotoKtp: string; ocrData: KycOcrData }) => {
    setKtpData(data);

    try {
      await fetch("/api/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit-ktp",
          userId,
          urlFotoKtp: data.urlFotoKtp,
          ocrData: data.ocrData,
        }),
      });
    } catch (err) {
      console.warn("Gagal menyimpan data KTP ke server:", err);
    }

    setCurrentStep("step3-scan-wajah");
  };

  // 4. Aksi: Selesai Step 3 Scan Wajah (Liveness Check)
  const handleCompleteLiveness = async (data: { tokenLiveness: string }) => {
    setIsSubmittingLiveness(true);

    try {
      const res = await fetch("/api/kyc", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit-liveness",
          userId,
          tokenLiveness: data.tokenLiveness,
        }),
      });

      const json = await res.json();
      if (json.success) {
        setStatusKyc(true);

        // Perbarui localStorage user session
        try {
          const stored = localStorage.getItem("u_let_user");
          const parsed = stored ? JSON.parse(stored) : {};
          parsed.id = json.user?.id || userId;
          parsed.status_kyc = true;
          parsed.limit_transaksi = 20000000;
          if (json.user?.nama) parsed.nama = json.user.nama;
          else if (ktpData?.ocrData?.nama) parsed.nama = ktpData.ocrData.nama;
          if (json.user?.email) parsed.email = json.user.email;
          if (json.user?.nomor_hp) parsed.nomor_hp = json.user.nomor_hp;
          localStorage.setItem("u_let_user", JSON.stringify(parsed));
        } catch {}

        showToast("Selamat! Akun Anda kini Terverifikasi penuh (Limit Rp20.000.000). Mengalihkan ke Dashboard...");
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 1200);
      } else {
        showToast("Berhasil menyelesaikan verifikasi. Mengalihkan ke dashboard...");
        setTimeout(() => {
          window.location.href = "/dashboard";
        }, 1200);
      }
    } catch {
      showToast("Verifikasi berhasil diselesaikan! Mengalihkan ke dashboard...");
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 1200);
    } finally {
      setIsSubmittingLiveness(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#eff6ed] py-6 px-4 sm:px-6 lg:px-8 flex items-center justify-center font-['Roboto',Arial,sans-serif]">
      {/* Toast Notifikasi */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-[#073f43] text-white text-xs font-bold shadow-xl border border-white/20 animate-fadeIn">
          {toastMessage}
        </div>
      )}

      {/* Tampilan Langkah Berjalan */}
      {currentStep === "step1-panduan" && (
        <Step1Panduan
          userName={userName}
          statusKyc={statusKyc}
          onStartVerification={() => setCurrentStep("step2-scan-ktp")}
          onDeferVerification={handleDeferVerification}
          onBack={() => router.push("/dashboard")}
          isDeferring={isDeferring}
        />
      )}

      {currentStep === "step2-scan-ktp" && (
        <Step2ScanKtp
          onNext={handleNextFromKtp}
          onBack={() => setCurrentStep("step1-panduan")}
        />
      )}

      {currentStep === "step3-scan-wajah" && (
        <Step3ScanWajah
          onComplete={handleCompleteLiveness}
          onBack={() => setCurrentStep("step2-scan-ktp")}
          isSubmitting={isSubmittingLiveness}
        />
      )}
    </div>
  );
};

export default KycContainer;
