"use client";

import React, { useState, useEffect, useRef } from "react";
import { UserProfileData, UpdateProfileInput } from "../types";
import { updateProfileSchema } from "../schemas/profile.schema";
import { Camera, CheckCircle2, AlertCircle, X, RefreshCw, Mail, ArrowRight } from "lucide-react";

interface EditProfileSubpageProps {
  profile: UserProfileData;
  onSave: (data: UpdateProfileInput) => Promise<boolean>;
  onSendEmailOtp: (email: string) => Promise<{ success: boolean; debugOtp?: string }>;
  onVerifyEmailOtp: (email: string, otp: string) => Promise<boolean>;
  onCancel: () => void;
}

export const EditProfileSubpage: React.FC<EditProfileSubpageProps> = ({
  profile,
  onSave,
  onSendEmailOtp,
  onVerifyEmailOtp,
  onCancel,
}) => {
  // Form State
  const [form, setForm] = useState<UpdateProfileInput>({
    namaLengkap: profile.namaLengkap,
    nomorHp: profile.nomorHp,
    email: profile.email,
    urlFotoProfil: profile.urlFotoProfil,
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleAvatarFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        alert("Ukuran gambar maksimal 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setForm((prev) => ({ ...prev, urlFotoProfil: base64 }));
        if (typeof window !== "undefined") {
          localStorage.setItem("u_let_avatar", base64);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // Email OTP Splash Overlay State (WF 6)
  const [showEmailSplash, setShowEmailSplash] = useState(false);
  const [otpValues, setOtpValues] = useState<string[]>(["", "", "", "", "", ""]);
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpSuccess, setOtpSuccess] = useState<string | null>(null);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [countdown, setCountdown] = useState<number>(60);
  const [debugOtpCode, setDebugOtpCode] = useState<string | null>("123456");

  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Deteksi perubahan form (Form Dirty-Check per AC-04)
  const isDirty =
    form.namaLengkap !== profile.namaLengkap ||
    form.nomorHp !== profile.nomorHp ||
    form.email !== profile.email ||
    form.urlFotoProfil !== profile.urlFotoProfil;

  // Countdown timer untuk kirim ulang OTP
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (showEmailSplash && countdown > 0) {
      timer = setInterval(() => setCountdown((c) => c - 1), 1000);
    }
    return () => clearInterval(timer);
  }, [showEmailSplash, countdown]);

  // Validasi Zod saat input berubah
  const validateField = (field: keyof UpdateProfileInput, value: string) => {
    const updated = { ...form, [field]: value };
    const result = updateProfileSchema.safeParse(updated);
    if (!result.success) {
      const match = result.error.issues.find((i) => i.path[0] === field);
      setErrors((prev) => ({
        ...prev,
        [field]: match ? match.message : "",
      }));
    } else {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  // Submit Simpan Perubahan
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = updateProfileSchema.safeParse(form);
    if (!result.success) {
      const errMap: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) errMap[err.path[0] as string] = err.message;
      });
      setErrors(errMap);
      return;
    }

    setIsSaving(true);
    const success = await onSave(form);
    setIsSaving(false);
    if (success) {
      onCancel(); // Kembali ke halaman utama profil
    }
  };

  // Buka Splash Verifikasi Email
  const handleOpenEmailVerification = async () => {
    setShowEmailSplash(true);
    setOtpValues(["", "", "", "", "", ""]);
    setOtpError(null);
    setOtpSuccess(null);
    setCountdown(60);

    const res = await onSendEmailOtp(form.email);
    if (res.debugOtp) {
      setDebugOtpCode(res.debugOtp);
    }
  };

  // Handle Input OTP 6 Kotak
  const handleOtpChange = (index: number, val: string) => {
    if (!/^\d*$/.test(val)) return;
    const newOtp = [...otpValues];
    newOtp[index] = val.slice(-1);
    setOtpValues(newOtp);

    // Auto-focus kotak berikutnya
    if (val && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpValues[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    }
  };

  // Verifikasi Kode OTP
  const handleConfirmOtp = async () => {
    const fullOtp = otpValues.join("");
    if (fullOtp.length !== 6) {
      setOtpError("Masukkan 6 digit kode OTP secara lengkap");
      return;
    }

    setIsVerifyingOtp(true);
    setOtpError(null);

    const success = await onVerifyEmailOtp(form.email, fullOtp);
    setIsVerifyingOtp(false);

    if (success) {
      setOtpSuccess("Email berhasil diverifikasi!");
      setTimeout(() => {
        setShowEmailSplash(false);
      }, 1200);
    } else {
      setOtpError("Kode OTP tidak valid atau kadaluarsa");
    }
  };

  // Kirim Ulang OTP
  const handleResendOtp = async () => {
    if (countdown > 0) return;
    setCountdown(60);
    setOtpError(null);
    const res = await onSendEmailOtp(form.email);
    if (res.debugOtp) setDebugOtpCode(res.debugOtp);
  };

  const initials = form.namaLengkap
    ? form.namaLengkap
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "FN";

  return (
    <div className="relative animate-fadeIn">
      {/* Konten Halaman Edit Profil */}
      <div className={`space-y-6 max-w-2xl mx-auto pb-12 ${showEmailSplash ? "filter blur-sm pointer-events-none" : ""}`}>
        {/* Page Heading (WF 6: Eyebrow, Judul: Edit Profil, Deskripsi Singkat) */}
        <div>
          <span className="text-[10px] tracking-[0.16em] uppercase font-extrabold text-[#009339] block mb-1">
            EDIT PROFILE
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#022f3a] font-['Raleway'] leading-tight">
            Edit Profil
          </h1>
          <p className="text-xs text-[#71858a] mt-0.5">
            Perbarui informasi nama lengkap, nomor HP, dan email akun U-LET Anda.
          </p>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 rounded-2xl bg-white border border-[#dce8de] shadow-sm space-y-6">
          {/* Avatar Profil di Atas Form, Rata Tengah dengan Icon Kamera Upload (WF 6) */}
          <div className="flex flex-col items-center justify-center">
            <div className="relative">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-[#67c18d] via-[#8ae160] to-[#c4eea9] text-[#073b43] font-black text-3xl grid place-items-center shadow-lg border-4 border-white overflow-hidden">
                {form.urlFotoProfil ? (
                  <img src={form.urlFotoProfil} alt="Foto Profil" className="w-full h-full object-cover" />
                ) : (
                  initials
                )}
              </div>
              <button
                type="button"
                title="Unggah foto profil"
                onClick={() => fileInputRef.current?.click()}
                className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-[#009339] text-white flex items-center justify-center border-2 border-white shadow-md hover:bg-[#007a2f] transition-all cursor-pointer"
              >
                <Camera className="w-4 h-4 stroke-[2.2]" />
              </button>
              <input
                type="file"
                ref={fileInputRef}
                accept="image/*"
                onChange={handleAvatarFile}
                className="hidden"
              />
            </div>
            <small className="text-[11px] text-[#819294] mt-2 font-medium">
              Ketuk kamera untuk mengunggah foto profil dari perangkat
            </small>
          </div>

          {/* Field Form Disusun Vertikal Satu Field Per Baris (WF 6) */}
          <div className="space-y-4 pt-2">
            {/* Field 1: Nama Lengkap */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#022f3a] block">
                Nama Lengkap
              </label>
              <input
                type="text"
                value={form.namaLengkap}
                onChange={(e) => {
                  setForm({ ...form, namaLengkap: e.target.value });
                  validateField("namaLengkap", e.target.value);
                }}
                className="w-full px-4 py-3 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs font-semibold text-[#022f3a] focus:border-[#7ed957] focus:outline-none focus:ring-2 focus:ring-[#7ed957]/20 transition-all"
                placeholder="Nama Lengkap Anda"
              />
              {errors.namaLengkap && (
                <p className="text-[11px] text-[#bd4a44] font-medium">{errors.namaLengkap}</p>
              )}
            </div>

            {/* Field 2: Nomor HP dengan Prefix Kode Negara */}
            <div className="space-y-1">
              <label className="text-xs font-bold text-[#022f3a] block">
                Nomor HP (Terdaftar)
              </label>
              <div className="flex items-center rounded-xl border border-[#dce8de] bg-[#fbfdf9] overflow-hidden focus-within:border-[#7ed957] focus-within:ring-2 focus-within:ring-[#7ed957]/20 transition-all">
                <span className="px-3.5 py-3 bg-[#edf5e8] border-r border-[#dce8de] text-xs font-bold text-[#345942]">
                  🇮🇩 +62
                </span>
                <input
                  type="text"
                  value={form.nomorHp.replace(/^\+62/, "")}
                  onChange={(e) => {
                    const clean = e.target.value.replace(/[^0-9]/g, "");
                    const full = `+62${clean}`;
                    setForm({ ...form, nomorHp: full });
                    validateField("nomorHp", full);
                  }}
                  className="w-full px-4 py-3 bg-transparent text-xs font-semibold text-[#022f3a] focus:outline-none font-mono"
                  placeholder="81291998087"
                />
              </div>
              {errors.nomorHp && (
                <p className="text-[11px] text-[#bd4a44] font-medium">{errors.nomorHp}</p>
              )}
            </div>

            {/* Field 3: Email & Status Verifikasi Email */}
            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-[#022f3a] block">
                  Alamat Email
                </label>
                {/* Status Verifikasi Email */}
                {profile.statusVerifikasiEmail && form.email === profile.email ? (
                  <span className="text-[10px] font-bold text-[#1e783a] bg-[#e1f6d8] px-2 py-0.5 rounded-md flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" />
                    <span>Terverifikasi</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleOpenEmailVerification}
                    className="text-[10px] font-bold text-[#946800] bg-[#fff3ce] hover:bg-[#fae8b2] px-2 py-0.5 rounded-md transition-colors cursor-pointer flex items-center gap-1"
                  >
                    <AlertCircle className="w-3 h-3" />
                    <span>Belum Terverifikasi · <b>Verifikasi Sekarang</b></span>
                  </button>
                )}
              </div>

              <input
                type="email"
                value={form.email}
                onChange={(e) => {
                  setForm({ ...form, email: e.target.value });
                  validateField("email", e.target.value);
                }}
                className="w-full px-4 py-3 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs font-semibold text-[#022f3a] focus:border-[#7ed957] focus:outline-none focus:ring-2 focus:ring-[#7ed957]/20 transition-all"
                placeholder="nama@email.com"
              />
              {errors.email && (
                <p className="text-[11px] text-[#bd4a44] font-medium">{errors.email}</p>
              )}
            </div>
          </div>

          {/* Tombol Aksi Dibagi Rata 50:50 Mengikuti Lebar Form (WF 6, AC-04) */}
          <div className="pt-4 border-t border-[#edf4ec] grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="w-full py-3 px-4 rounded-xl border border-[#cbded0] bg-white text-[#556e71] hover:bg-[#f6faf4] text-xs font-bold transition-all cursor-pointer active:scale-98 text-center"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={!isDirty || isSaving}
              className="w-full py-3 px-4 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-black transition-all shadow-sm disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer active:scale-98 text-center flex items-center justify-center gap-1.5"
            >
              {isSaving ? (
                <>
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <span>Simpan perubahan</span>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* SPLASH SCREEN VERIFIKASI EMAIL (WF 6: Overlay di Atas Halaman Edit Profil) */}
      {showEmailSplash && (
        <div className="fixed inset-0 z-50 bg-[#042224]/40 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#e1ece1] p-6 sm:p-8 relative animate-scaleUp">
            {/* Tombol Tutup */}
            <button
              type="button"
              onClick={() => setShowEmailSplash(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-xl border border-[#e4ece5] text-[#64807b] hover:bg-[#f3f9f1] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Eyebrow & Judul */}
            <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase block mb-1">
              EMAIL VERIFICATION
            </span>
            <h2 className="text-xl sm:text-2xl font-black font-['Raleway'] text-[#022f3a] tracking-tight">
              Verifikasi Alamat Email
            </h2>
            <p className="text-xs text-[#718784] mt-1 mb-4 leading-relaxed">
              Kami telah mengirimkan 6 digit kode OTP verifikasi ke alamat email Anda.
            </p>

            {/* Email Recipient Card */}
            <div className="p-3.5 rounded-xl bg-[#f7fbf5] border border-[#e1eee0] flex items-center gap-3 mb-5">
              <span className="w-9 h-9 rounded-xl bg-[#e7f5e0] text-[#21834b] grid place-items-center shrink-0">
                <Mail className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <small className="text-[10px] text-[#7d9290] block">Alamat email tujuan:</small>
                <strong className="text-xs text-[#022f3a] font-bold truncate block">{form.email}</strong>
              </div>
            </div>

            {/* Enam Kotak Input OTP (WF 6) */}
            <div className="space-y-3">
              <label className="text-[11px] font-bold text-center block text-[#4b666a]">
                Masukkan 6 Digit Kode OTP
              </label>

              <div className="flex items-center justify-center gap-2 sm:gap-2.5">
                {otpValues.map((digit, i) => (
                  <input
                    key={i}
                    ref={(el) => {
                      otpInputRefs.current[i] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(i, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(i, e)}
                    className="w-10 h-12 sm:w-11 sm:h-14 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-center text-lg sm:text-xl font-bold font-mono text-[#022f3a] focus:border-[#7ed957] focus:ring-2 focus:ring-[#7ed957]/20 focus:outline-none transition-all"
                  />
                ))}
              </div>

              {/* Status Pesan */}
              {otpError && (
                <p className="text-xs text-red-600 font-semibold text-center mt-2 animate-shake">
                  {otpError}
                </p>
              )}
              {otpSuccess && (
                <p className="text-xs text-green-700 font-semibold text-center mt-2 animate-fadeIn">
                  {otpSuccess}
                </p>
              )}

              {/* Kirim Ulang Kode */}
              <div className="text-center pt-2">
                {countdown > 0 ? (
                  <span className="text-[11px] text-[#839795]">
                    Kirim ulang kode dalam <b className="text-[#022f3a]">{countdown} detik</b>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="text-xs font-bold text-[#009339] hover:underline cursor-pointer"
                  >
                    Kirim ulang kode OTP sekarang
                  </button>
                )}
              </div>

              {/* Petunjuk Demo */}
              {debugOtpCode && (
                <p className="text-[10px] text-[#91a19e] text-center italic mt-1">
                  (Kode OTP Simulasi: <b>{debugOtpCode}</b>)
                </p>
              )}
            </div>

            {/* Tombol Aksi Splash */}
            <div className="pt-6 space-y-2">
              <button
                type="button"
                disabled={isVerifyingOtp}
                onClick={handleConfirmOtp}
                className="w-full py-3 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-black transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
              >
                {isVerifyingOtp ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Memverifikasi...</span>
                  </>
                ) : (
                  <>
                    <span>Verifikasi Kode</span>
                    <ArrowRight className="w-4 h-4 stroke-[2.5]" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setShowEmailSplash(false)}
                className="w-full py-2.5 rounded-xl border border-[#dce8de] text-[#62777a] hover:bg-[#f8fbf6] text-xs font-bold transition-colors cursor-pointer"
              >
                Tutup / Kembali
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EditProfileSubpage;
