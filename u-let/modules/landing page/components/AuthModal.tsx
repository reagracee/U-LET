"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { X, CheckCircle2, AlertCircle } from "lucide-react";
import { RegisterAuthSchema } from "../schemas/auth.schema";
import { BrandIcon, UletLoader } from "@/components/brand";
import { UletPolicyModal } from "@/components/legal/UletPolicyModal";

interface AuthModalProps {
  isOpen: boolean;
  initialMode: "daftar" | "masuk";
  onClose: () => void;
  onSuccess?: (user: unknown) => void;
}

export default function AuthModal({
  isOpen,
  initialMode,
  onClose,
  onSuccess,
}: AuthModalProps) {
  const router = useRouter();
  const [mode, setMode] = useState<"daftar" | "masuk">(initialMode);
  const [nama, setNama] = useState("");
  const [emailOrPhone, setEmailOrPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [resultSuccess, setResultSuccess] = useState<string | null>(null);
  const [policyModal, setPolicyModal] = useState<"terms" | "privacy" | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    setResultSuccess(null);

    // 1. Validasi Zod pada client
    const validationResult = RegisterAuthSchema.safeParse({
      nama,
      emailOrPhone,
      password,
      actionChoice: mode,
    });

    if (!validationResult.success) {
      const fieldErrors: Record<string, string> = {};
      validationResult.error.issues.forEach((err) => {
        const field = String(err.path[0] || "form");
        if (!fieldErrors[field]) {
          fieldErrors[field] = err.message;
        }
      });
      setErrors(fieldErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      // 2. Kirim ke API endpoint yang memproses validasi Zod & hash password bcrypt
      const res = await fetch("/api/auth/register-quick", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nama,
          emailOrPhone,
          password,
          actionChoice: mode,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Gagal memproses autentikasi");
      }

      setResultSuccess(
        mode === "daftar"
          ? "Pendaftaran berhasil! Mengalihkan ke alur registrasi lengkap..."
          : "Autentikasi login berhasil! Mengalihkan ke Dashboard..."
      );

      if (data.user && typeof window !== "undefined") {
        localStorage.setItem("u_let_user", JSON.stringify(data.user));
      }

      if (onSuccess) {
        onSuccess(data.user);
      }

      setTimeout(() => {
        onClose();
        if (mode === "daftar") {
          router.push("/registrasi");
        } else {
          router.push("/dashboard");
        }
      }, 1200);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan";
      setErrors({ form: msg });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#021f25]/50 backdrop-blur-sm animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[460px] bg-white rounded-3xl p-7 sm:p-8 shadow-2xl border border-white/80 animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="modalTitle"
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          aria-label="Tutup jendela"
          className="absolute right-5 top-5 w-8 h-8 rounded-xl bg-[#f1f6ef] hover:bg-[#e4ece2] text-[#527075] flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Kicker & Title */}
        <div className="flex items-center gap-2 mb-1.5">
          <BrandIcon size={24} className="rounded-md" />
          <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase">
            AUTENTIKASI &amp; SESI
          </span>
        </div>
        <h2 id="modalTitle" className="font-heading font-extrabold text-2xl text-[#022f3a] mb-2">
          {mode === "daftar" ? "Daftar Akun Baru" : "Masuk ke Akun Terdaftar"}
        </h2>
        <p className="text-xs sm:text-sm text-[#718589] leading-relaxed mb-6">
          {mode === "daftar"
            ? "Mulai navigasi U-LET dengan membuat akun baru. Kata sandi akan di-hash menggunakan bcrypt & divalidasi dengan Zod."
            : "Masuk ke akun yang telah terdaftar untuk melanjutkan pemantauan saldo dan transaksi."}
        </p>

        {/* Mode Switcher */}
        <div className="flex p-1 bg-[#f1f6ef] rounded-xl mb-5">
          <button
            type="button"
            onClick={() => {
              setMode("daftar");
              setErrors({});
            }}
            className={`flex-1 py-2 text-xs font-extrabold rounded-lg transition-all ${
              mode === "daftar"
                ? "bg-white text-[#022f3a] shadow-sm"
                : "text-[#62777b] hover:text-[#022f3a]"
            }`}
          >
            Daftar Akun Baru
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("masuk");
              setErrors({});
            }}
            className={`flex-1 py-2 text-xs font-extrabold rounded-lg transition-all ${
              mode === "masuk"
                ? "bg-white text-[#022f3a] shadow-sm"
                : "text-[#62777b] hover:text-[#022f3a]"
            }`}
          >
            Masuk
          </button>
        </div>

        {mode === "daftar" && (
          <div className="mb-4 p-2.5 rounded-xl bg-[#eef8eb] border border-[#c4e5b9] flex items-center justify-between text-xs text-[#1c643b]">
            <span>Alur lengkap 4 langkah (OTP, PIN, e-KYC)?</span>
            <a
              href="/registrasi"
              className="font-extrabold text-[#009339] hover:underline shrink-0 ml-2"
            >
              Halaman Registrasi &rarr;
            </a>
          </div>
        )}

        {/* Alerts */}
        {errors.form && (
          <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errors.form}</span>
          </div>
        )}

        {resultSuccess && (
          <div className="mb-4 p-3 rounded-xl bg-green-50 border border-green-200 text-green-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{resultSuccess}</span>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "daftar" && (
            <div>
              <label className="block text-xs font-bold text-[#49656a] mb-1.5">Nama Lengkap</label>
              <input
                type="text"
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                placeholder="Contoh: Budi Santoso"
                className="w-full rounded-xl border border-[#d7e5d8] bg-[#fbfdf9] px-3.5 py-2.5 text-xs sm:text-sm text-[#022f3a] focus:outline-none focus:ring-2 focus:ring-[#7ed957]"
              />
              {errors.nama && <span className="text-[11px] text-red-500 mt-1 block">{errors.nama}</span>}
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-[#49656a] mb-1.5">
              Email / Nomor HP <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={emailOrPhone}
              onChange={(e) => setEmailOrPhone(e.target.value)}
              placeholder="nama@email.com / 08123456789"
              className="w-full rounded-xl border border-[#d7e5d8] bg-[#fbfdf9] px-3.5 py-2.5 text-xs sm:text-sm text-[#022f3a] focus:outline-none focus:ring-2 focus:ring-[#7ed957]"
            />
            {errors.emailOrPhone && (
              <span className="text-[11px] text-red-500 mt-1 block">{errors.emailOrPhone}</span>
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-[#49656a] mb-1.5">
              Kata Sandi / PIN Keamanan <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimal 6 karakter"
              className="w-full rounded-xl border border-[#d7e5d8] bg-[#fbfdf9] px-3.5 py-2.5 text-xs sm:text-sm text-[#022f3a] focus:outline-none focus:ring-2 focus:ring-[#7ed957]"
            />
            {errors.password && (
              <span className="text-[11px] text-red-500 mt-1 block">{errors.password}</span>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-sm font-black transition-all cursor-pointer shadow-md active:scale-95 disabled:opacity-60 flex items-center justify-center gap-2 mt-2"
          >
            {isSubmitting ? (
              <UletLoader
                variant="inline"
                size="sm"
                tone="on-primary"
                label="Memproses..."
              />
            ) : mode === "daftar" ? (
              "Daftar Akun Baru"
            ) : (
              "Masuk ke Akun"
            )}
          </button>

          <div className="pt-2 border-t border-[#e5eee6] flex items-center justify-between text-xs font-bold text-[#009339]">
            {mode === "daftar" ? (
              <a href="/registrasi" className="hover:underline flex items-center gap-1">
                Buka Alur Registrasi Lengkap (US-02) →
              </a>
            ) : (
              <a href="/login" className="hover:underline flex items-center gap-1">
                Buka Alur Masuk Lengkap (US-03) →
              </a>
            )}
            <a
              href={mode === "daftar" ? "/login" : "/registrasi"}
              className="text-[#71858a] font-normal hover:underline"
            >
              {mode === "daftar" ? "Ke Halaman Masuk" : "Ke Halaman Registrasi"}
            </a>
          </div>

          <p className="text-[10px] text-[#8a9a9b] text-center mt-3 leading-relaxed">
            Dengan mendaftar atau masuk, Anda menyetujui{" "}
            <button
              type="button"
              onClick={() => setPolicyModal("terms")}
              className="font-bold text-[#022f3a] hover:text-[#009339] underline underline-offset-2 cursor-pointer"
            >
              Syarat dan Ketentuan
            </button>{" "}
            serta{" "}
            <button
              type="button"
              onClick={() => setPolicyModal("privacy")}
              className="font-bold text-[#022f3a] hover:text-[#009339] underline underline-offset-2 cursor-pointer"
            >
              Kebijakan Privasi
            </button>{" "}
            U-LET.
          </p>
        </form>
      </div>

      <UletPolicyModal
        policyType={policyModal}
        onClose={() => setPolicyModal(null)}
        actionLabel="Saya Mengerti"
      />
    </div>
  );
}
