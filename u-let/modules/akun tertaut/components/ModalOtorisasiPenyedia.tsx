"use client";

import React, { useState } from "react";
import { ProviderItem, NumberFieldConfig } from "../types";
import { ProviderLogo } from "@/components/brand";

interface ModalOtorisasiPenyediaProps {
  provider: ProviderItem;
  isReconnect: boolean;
  defaultPhone?: string;
  onClose: () => void;
  onSubmitConnect: (identifier: string) => Promise<void>;
  showToast: (msg: string) => void;
}

export const ModalOtorisasiPenyedia: React.FC<ModalOtorisasiPenyediaProps> = ({
  provider,
  isReconnect,
  defaultPhone = "",
  onClose,
  onSubmitConnect,
  showToast,
}) => {
  const isBank = provider.kind === "Bank";

  const config: NumberFieldConfig = isBank
    ? {
        isBank: true,
        label: "Nomor rekening",
        min: 10,
        max: 20,
        placeholder: "Masukkan nomor rekening",
        hint: "Masukkan 10–20 digit nomor rekening. Hanya angka yang dapat dimasukkan.",
        verifyAction: "Verifikasi rekening",
        verifiedLabel: "Rekening terverifikasi",
        loadingLabel: "Memverifikasi rekening...",
      }
    : {
        isBank: false,
        label: "Nomor telepon",
        min: 10,
        max: 13,
        placeholder: "Masukkan nomor telepon terdaftar",
        hint: "Masukkan 10–13 digit nomor telepon yang terdaftar pada akun. Hanya angka yang dapat dimasukkan.",
        verifyAction: "Verifikasi nomor telepon",
        verifiedLabel: "Nomor terverifikasi",
        loadingLabel: "Memverifikasi nomor telepon...",
      };

  const initialPhone = !isBank && defaultPhone
    ? defaultPhone.replace(/\D/g, "").replace(/^62/, "0")
    : "";
  const [inputVal, setInputVal] = useState(initialPhone);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [verifiedNumber, setVerifiedNumber] = useState("");
  const [consentChecked, setConsentChecked] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Handle perubahan input (hanya angka)
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value.replace(/\D/g, "").slice(0, config.max);
    setInputVal(raw);

    // Reset status verifikasi jika nomor diubah
    if (raw !== verifiedNumber) {
      setIsVerified(false);
      setVerifiedNumber("");
      setConsentChecked(false);
    }
  };

  // Simulasi verifikasi nomor
  const handleVerify = () => {
    if (inputVal.length < config.min || inputVal.length > config.max) {
      showToast(
        inputVal.length === 0
          ? `Masukkan ${config.label.toLowerCase()} terlebih dahulu.`
          : `${config.label} harus berisi ${config.min}–${config.max} digit.`
      );
      return;
    }

    setIsVerifying(true);

    setTimeout(() => {
      setIsVerifying(false);
      setIsVerified(true);
      setVerifiedNumber(inputVal);
      showToast(config.verifiedLabel);
    }, 1500);
  };

  // Submit Otorisasi
  const handleAuthorize = async () => {
    if (!isVerified || inputVal !== verifiedNumber) {
      showToast("Harap verifikasi nomor terlebih dahulu.");
      return;
    }
    if (!consentChecked) {
      showToast("Persetujuan akses diperlukan sebelum menghubungkan akun.");
      return;
    }

    setIsSubmitting(true);
    try {
      await onSubmitConnect(verifiedNumber);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-[#011d23]/50 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-[480px] bg-white rounded-[24px] shadow-2xl p-6 relative max-h-[90vh] overflow-y-auto animate-scaleUp">
        {/* Tombol Tutup X */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-5 top-5 w-8 h-8 rounded-xl bg-[#f1f5ef] hover:bg-[#e4ece2] text-[#5e7779] flex items-center justify-center font-bold text-lg transition-colors cursor-pointer"
        >
          ×
        </button>

        {/* Header Modal (WF 7 Modal 2) */}
        <span className="text-[10px] tracking-[0.16em] font-extrabold text-[#009339] uppercase">
          OTORISASI PENYEDIA
        </span>
        <h2 className="font-heading font-extrabold text-xl text-[#022f3a] mt-1 mb-2">
          {isReconnect ? "Hubungkan kembali" : "Hubungkan"} {provider.name}
        </h2>
        <p className="text-xs text-[#7b8e90] leading-relaxed mb-4">
          Lanjutkan proses persetujuan untuk mengizinkan U-LET menampilkan ringkasan informasi akun{" "}
          {provider.name}.
        </p>

        {/* Ringkasan Penyedia */}
        <section aria-label="Ringkasan penyedia" className="mb-4">
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f9faf7] border border-[#e5ece5]">
            <div className="flex items-center gap-3">
              <ProviderLogo id={provider.id} name={provider.name} size="md" />
              <div>
                <b className="block text-xs font-bold text-[#022f3a]">{provider.name}</b>
                <small className="block text-[11px] text-[#8b9b9c]">{provider.kind}</small>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#fff3ce] text-[#946800]">
              Belum terhubung
            </span>
          </div>
        </section>

        {/* Form Akun Penyedia */}
        <section aria-label="Akun penyedia" className="space-y-4 mb-4">
          <div className="space-y-1.5">
            <label htmlFor="providerAccountNumber" className="block text-xs font-bold text-[#022f3a]">
              {config.label}
            </label>
            <input
              id="providerAccountNumber"
              type="text"
              inputMode="numeric"
              maxLength={config.max}
              value={inputVal}
              onChange={handleInputChange}
              placeholder={config.placeholder}
              className="w-full px-3.5 py-3 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs font-medium text-[#022f3a] focus:outline-none focus:border-[#7ed957] focus:ring-2 focus:ring-[#7ed957]/20 transition-all tracking-wide"
            />
            <small className="block text-[10px] text-[#899a9b]">{config.hint}</small>
          </div>

          {/* Tombol Verifikasi */}
          <button
            type="button"
            onClick={handleVerify}
            disabled={isVerifying || isVerified}
            className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              isVerified
                ? "bg-[#e1f6d8] text-[#1e783a] border border-[#a2deb0] cursor-default"
                : isVerifying
                ? "bg-[#edf4eb] text-[#71858a] cursor-wait"
                : "bg-[#073d44] hover:bg-[#094d56] text-white shadow-sm"
            }`}
          >
            {isVerifying ? (
              <>
                <svg className="animate-spin w-4 h-4 text-[#009339]" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                </svg>
                <span>{config.loadingLabel}</span>
              </>
            ) : isVerified ? (
              <>
                <svg className="w-4 h-4 text-[#009339]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                  <path d="M20 6 9 17l-5-5" />
                </svg>
                <span>{config.verifiedLabel}</span>
              </>
            ) : (
              <span>{config.verifyAction}</span>
            )}
          </button>
        </section>

        {/* Persetujuan Akses Checkbox (WF 7) */}
        <section aria-label="Persetujuan akses" className="space-y-3 mb-6">
          <label
            className={`flex items-start gap-3 p-3.5 rounded-xl border transition-all cursor-pointer ${
              !isVerified
                ? "opacity-50 pointer-events-none bg-[#fafafa] border-[#e8ece8]"
                : consentChecked
                ? "bg-[#f2faee] border-[#a4deb1]"
                : "bg-white border-[#dce8de]"
            }`}
          >
            <input
              type="checkbox"
              disabled={!isVerified}
              checked={consentChecked}
              onChange={(e) => setConsentChecked(e.target.checked)}
              className="mt-0.5 w-4 h-4 rounded text-[#009339] focus:ring-[#7ed957] accent-[#009339] cursor-pointer"
            />
            <span className="text-[11px] text-[#4b6366] leading-relaxed">
              Saya memberikan persetujuan untuk menghubungkan akun ini dan membagikan data yang diperlukan kepada U-LET
              sesuai izin penyedia.
            </span>
          </label>

          <div className="text-[10px] text-[#819294] italic px-1">
            Izin akses dapat ditinjau dan dicabut kembali melalui menu Kelola sumber dana.
          </div>
        </section>

        {/* CTA Buttons */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl border border-[#dce8de] text-xs font-bold text-[#022f3a] hover:bg-[#f7faf6] transition-all cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={!isVerified || !consentChecked || isSubmitting}
            onClick={handleAuthorize}
            className={`flex-1 py-3 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              !isVerified || !consentChecked || isSubmitting
                ? "bg-[#dce6dc] text-[#91a396] cursor-not-allowed"
                : "bg-[#7ed957] hover:bg-[#6ecb46] text-[#022f3a] shadow-[0_4px_14px_rgba(126,217,87,0.3)]"
            }`}
          >
            {isSubmitting ? "Menghubungkan..." : "Setujui & hubungkan"}
          </button>
        </div>
      </div>
    </div>
  );
};
