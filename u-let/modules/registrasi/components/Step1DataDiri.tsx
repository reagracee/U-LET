"use client";

import React, { useState } from "react";
import { ArrowRight, Eye, EyeOff } from "lucide-react";
import { UletLoader } from "@/components/brand";
import { UletPolicyModal } from "@/components/legal/UletPolicyModal";
import { Step1DataDiriSchema } from "../schemas/registrasi.schema";
import { RegistrationFormData } from "../types";

interface Step1DataDiriProps {
  formData: RegistrationFormData;
  setFormData: React.Dispatch<React.SetStateAction<RegistrationFormData>>;
  onNext: () => void;
  isLoading: boolean;
  errorMessage?: string | null;
  onGoToLogin: () => void;
}

export default function Step1DataDiri({
  formData,
  setFormData,
  onNext,
  isLoading,
  errorMessage,
  onGoToLogin,
}: Step1DataDiriProps) {
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [policyModal, setPolicyModal] = useState<"terms" | "privacy" | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFieldErrors({});

    // Validasi Zod di client sebelum submit
    const result = Step1DataDiriSchema.safeParse({
      nama: formData.nama,
      nomorHp: formData.nomorHp,
      email: formData.email,
      kanalPengiriman: formData.kanalPengiriman,
      password: formData.password,
      persetujuan: formData.persetujuan,
    });

    if (!result.success) {
      const errMap: Record<string, string> = {};
      result.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || "form");
        if (!errMap[key]) {
          errMap[key] = issue.message;
        }
      });
      setFieldErrors(errMap);
      return;
    }

    onNext();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Header Section */}
      <div className="mb-6">
        <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase block mb-1">
          LANGKAH 01 · DATA DIRI
        </span>
        <h1 className="font-heading font-black text-2xl sm:text-3xl text-[#022f3a] mb-2">
          Buat akun U-LET
        </h1>
        <p className="text-xs sm:text-sm text-[#7c9091] leading-relaxed">
          Mulai dengan data dasar. Verifikasi nomor dilakukan lewat OTP SMS atau WhatsApp.
        </p>
      </div>

      {/* Global error message */}
      {errorMessage && (
        <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold">
          {errorMessage}
        </div>
      )}

      {/* 1. Nama Lengkap */}
      <div>
        <label className="block text-[11px] font-extrabold text-[#49656a] uppercase tracking-wider mb-1.5">
          Nama Lengkap
        </label>
        <input
          type="text"
          required
          placeholder="Nama sesuai identitas"
          value={formData.nama}
          onChange={(e) => {
            setFormData((prev) => ({ ...prev, nama: e.target.value }));
            if (fieldErrors.nama) setFieldErrors((prev) => ({ ...prev, nama: "" }));
          }}
          className={`w-full px-4 py-3 rounded-xl border bg-[#fbfdf9] text-sm text-[#022f3a] outline-none transition-all ${
            fieldErrors.nama
              ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
              : "border-[#dce8de] focus:border-[#009339] focus:ring-2 focus:ring-[#7ed957]/20"
          }`}
        />
        {fieldErrors.nama && (
          <p className="text-red-500 text-[11px] mt-1 font-medium">{fieldErrors.nama}</p>
        )}
      </div>

      {/* 2. Nomor HP Aktif (dengan Prefix +62) */}
      <div>
        <label className="block text-[11px] font-extrabold text-[#49656a] uppercase tracking-wider mb-1.5">
          Nomor HP Aktif
        </label>
        <div
          className={`flex items-center rounded-xl border bg-[#fbfdf9] overflow-hidden transition-all ${
            fieldErrors.nomorHp
              ? "border-red-400 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100"
              : "border-[#dce8de] focus-within:border-[#009339] focus-within:ring-2 focus-within:ring-[#7ed957]/20"
          }`}
        >
          <span className="px-3.5 py-3 border-r border-[#e5ece5] bg-[#f5f8f4] text-[#63777a] font-bold text-xs select-none">
            +62
          </span>
          <input
            type="tel"
            required
            placeholder="812 3456 7890"
            value={formData.nomorHp}
            onChange={(e) => {
              // Strip non-numeric and strip starting +62/62/0 if user types it
              let val = e.target.value.replace(/[^0-9]/g, "");
              if (val.startsWith("62")) val = val.slice(2);
              else if (val.startsWith("0")) val = val.slice(1);
              setFormData((prev) => ({ ...prev, nomorHp: val }));
              if (fieldErrors.nomorHp) setFieldErrors((prev) => ({ ...prev, nomorHp: "" }));
            }}
            className="flex-1 px-4 py-3 bg-transparent text-sm text-[#022f3a] outline-none"
          />
        </div>
        <p className="text-[10px] text-[#899a9b] mt-1">
          Nomor ini akan digunakan untuk verifikasi dan keamanan akun.
        </p>
        {fieldErrors.nomorHp && (
          <p className="text-red-500 text-[11px] mt-1 font-medium">{fieldErrors.nomorHp}</p>
        )}
      </div>

      {/* 3. Alamat Email */}
      <div>
        <label className="block text-[11px] font-extrabold text-[#49656a] uppercase tracking-wider mb-1.5">
          Email
        </label>
        <input
          type="email"
          required
          placeholder="nama@email.com"
          value={formData.email}
          onChange={(e) => {
            setFormData((prev) => ({ ...prev, email: e.target.value }));
            if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: "" }));
          }}
          className={`w-full px-4 py-3 rounded-xl border bg-[#fbfdf9] text-sm text-[#022f3a] outline-none transition-all ${
            fieldErrors.email
              ? "border-red-400 focus:border-red-500 focus:ring-2 focus:ring-red-100"
              : "border-[#dce8de] focus:border-[#009339] focus:ring-2 focus:ring-[#7ed957]/20"
          }`}
        />
        {fieldErrors.email && (
          <p className="text-red-500 text-[11px] mt-1 font-medium">{fieldErrors.email}</p>
        )}
      </div>

      {/* 4. Kanal Verifikasi OTP (WhatsApp / SMS) */}
      <div>
        <label className="block text-[11px] font-extrabold text-[#49656a] uppercase tracking-wider mb-1.5">
          Verifikasi Nomor Melalui
        </label>
        <div className="grid grid-cols-2 gap-3">
          <label
            className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
              formData.kanalPengiriman === "whatsapp"
                ? "border-[#009339] bg-[#eef8eb] text-[#022f3a] font-bold shadow-sm"
                : "border-[#dce8de] bg-[#fbfdf9] text-[#62777a] hover:bg-[#f6faf4]"
            }`}
          >
            <input
              type="radio"
              name="kanalPengiriman"
              value="whatsapp"
              checked={formData.kanalPengiriman === "whatsapp"}
              onChange={() => setFormData((prev) => ({ ...prev, kanalPengiriman: "whatsapp" }))}
              className="accent-[#009339]"
            />
            <span className="text-xs">WhatsApp</span>
          </label>

          <label
            className={`flex items-center gap-2.5 p-3 rounded-xl border cursor-pointer transition-all ${
              formData.kanalPengiriman === "sms"
                ? "border-[#009339] bg-[#eef8eb] text-[#022f3a] font-bold shadow-sm"
                : "border-[#dce8de] bg-[#fbfdf9] text-[#62777a] hover:bg-[#f6faf4]"
            }`}
          >
            <input
              type="radio"
              name="kanalPengiriman"
              value="sms"
              checked={formData.kanalPengiriman === "sms"}
              onChange={() => setFormData((prev) => ({ ...prev, kanalPengiriman: "sms" }))}
              className="accent-[#009339]"
            />
            <span className="text-xs">SMS</span>
          </label>
        </div>
      </div>

      {/* 5. Kata Sandi */}
      <div>
        <label className="block text-[11px] font-extrabold text-[#49656a] uppercase tracking-wider mb-1.5">
          Kata Sandi Akun
        </label>
        <div
          className={`flex items-center rounded-xl border bg-[#fbfdf9] overflow-hidden transition-all ${
            fieldErrors.password
              ? "border-red-400 focus-within:border-red-500 focus-within:ring-2 focus-within:ring-red-100"
              : "border-[#dce8de] focus-within:border-[#009339] focus-within:ring-2 focus-within:ring-[#7ed957]/20"
          }`}
        >
          <input
            type={showPassword ? "text" : "password"}
            required
            placeholder="Minimal 8 karakter (huruf besar, kecil, angka)"
            value={formData.password}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, password: e.target.value }));
              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: "" }));
            }}
            className="flex-1 px-4 py-3 bg-transparent text-sm text-[#022f3a] outline-none"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="px-3.5 text-[#73888b] hover:text-[#022f3a] transition-colors"
            aria-label="Toggle password visibility"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
        {fieldErrors.password && (
          <p className="text-red-500 text-[11px] mt-1 font-medium">{fieldErrors.password}</p>
        )}
      </div>

      {/* 6. Checkbox Persetujuan Syarat & Ketentuan */}
      <div className="pt-2">
        <label className="flex items-start gap-2.5 cursor-pointer text-xs text-[#62777a] leading-relaxed">
          <input
            type="checkbox"
            checked={formData.persetujuan}
            onChange={(e) => {
              setFormData((prev) => ({ ...prev, persetujuan: e.target.checked }));
              if (fieldErrors.persetujuan) setFieldErrors((prev) => ({ ...prev, persetujuan: "" }));
            }}
            className="accent-[#009339] mt-0.5 rounded w-4 h-4 shrink-0"
          />
          <span>
            Saya menyetujui{" "}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setPolicyModal("terms");
              }}
              className="font-bold text-[#022f3a] hover:text-[#009339] underline underline-offset-2 cursor-pointer"
            >
              Syarat &amp; Ketentuan
            </button>{" "}
            dan{" "}
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setPolicyModal("privacy");
              }}
              className="font-bold text-[#022f3a] hover:text-[#009339] underline underline-offset-2 cursor-pointer"
            >
              Kebijakan Privasi
            </button>{" "}
            U-LET.
          </span>
        </label>
        {fieldErrors.persetujuan && (
          <p className="text-red-500 text-[11px] mt-1 font-medium">{fieldErrors.persetujuan}</p>
        )}
      </div>

      {/* CTA Submit Button */}
      <div className="pt-4">
        <button
          type="submit"
          disabled={isLoading}
          className="w-full py-3.5 px-6 rounded-xl bg-[#7ed957] text-[#022f3a] text-sm font-extrabold hover:bg-[#6ecb47] hover:shadow-lg hover:shadow-[#7ed957]/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 active:scale-98 shadow-sm"
        >
          {isLoading ? (
            <UletLoader
              variant="inline"
              size="sm"
              tone="on-primary"
              label="Memproses Data..."
            />
          ) : (
            <>
              <span>Kirim kode verifikasi</span>
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </>
          )}
        </button>
      </div>

      {/* Footer Switch to Login */}
      <div className="text-center pt-3 text-xs text-[#718589]">
        Sudah punya akun?{" "}
        <button
          type="button"
          onClick={onGoToLogin}
          className="font-extrabold text-[#009339] hover:underline cursor-pointer"
        >
          Masuk
        </button>
      </div>

      <UletPolicyModal
        policyType={policyModal}
        onClose={() => setPolicyModal(null)}
        actionLabel="Saya Mengerti"
      />
    </form>
  );
}
