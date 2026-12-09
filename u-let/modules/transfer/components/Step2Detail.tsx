"use client";

import React, { useEffect, useState } from "react";
import {
  BankProvider,
  EwalletProvider,
  TransferDestinationType,
  TransferFormData,
  TRANSACTION_CATEGORIES,
} from "../types";

interface Step2DetailProps {
  userId?: string;
  destinationType: TransferDestinationType;
  banks: BankProvider[];
  ewallets: EwalletProvider[];
  formData: TransferFormData;
  setFormData: React.Dispatch<React.SetStateAction<TransferFormData>>;
  onBack: () => void;
  onProceedSingleSource: () => void;
  onProceedMultiPayment: () => void;
  onProceedUlet: () => void;
  showToast: (msg: string) => void;
}

export const Step2Detail: React.FC<Step2DetailProps> = ({
  userId,
  destinationType,
  banks,
  ewallets,
  formData,
  setFormData,
  onBack,
  onProceedSingleSource,
  onProceedMultiPayment,
  onProceedUlet,
  showToast,
}) => {
  const isBank = destinationType === "BANK";
  const isEwallet = destinationType === "EWALLET";
  const isUlet = destinationType === "ULET";
  const isTargetUlet =
    isUlet ||
    (isEwallet &&
      formData.provider.toUpperCase().replace(/[^A-Z0-9]/g, "") === "ULET");

  const [inquiryLoading, setInquiryLoading] = useState(false);
  const [uletLookupState, setUletLookupState] = useState<{
    status: "idle" | "checking" | "found" | "error";
    name?: string;
    photoUrl?: string | null;
    message?: string;
  }>({ status: "idle" });

  useEffect(() => {
    if (!isTargetUlet) {
      setUletLookupState({ status: "idle" });
      return;
    }

    const digits = formData.targetNumber.replace(/\D/g, "");
    if (digits.length < 10 || digits.length > 13) {
      setUletLookupState({ status: "idle" });
      return;
    }

    let cancelled = false;
    setUletLookupState({ status: "checking" });

    const timer = setTimeout(async () => {
      try {
        const res = await fetch("/api/transfer", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "inquire",
            userId,
            destinationType,
            provider: formData.provider || "U-LET",
            targetNumber: digits,
          }),
        });
        const json = await res.json();
        if (cancelled) return;

        if (!res.ok || !json.success || !json.data?.recipientName) {
          setFormData((prev) => ({ ...prev, recipientName: "" }));
          setUletLookupState({
            status: "error",
            message:
              json.error ||
              "Nomor telepon belum terdaftar di U-LET.",
          });
          return;
        }

        const verifiedName = String(json.data.recipientName);
        setFormData((prev) => ({ ...prev, recipientName: verifiedName }));
        setUletLookupState({
          status: "found",
          name: verifiedName,
          photoUrl: json.data.recipientPhotoUrl || null,
        });
      } catch {
        if (!cancelled) {
          setUletLookupState({
            status: "error",
            message: "Gagal memeriksa nomor terdaftar U-LET.",
          });
        }
      }
    }, 320);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [isTargetUlet, formData.targetNumber, formData.provider, destinationType, userId, setFormData]);

  // Validasi form lokal
  const validateForm = (): boolean => {
    if ((isBank || isEwallet) && !formData.provider) {
      showToast(`Pilih ${isBank ? "bank" : "e-wallet"} tujuan terlebih dahulu.`);
      return false;
    }
    const len = formData.targetNumber.length;
    if (isBank) {
      if (len < 10 || len > 20) {
        showToast("Nomor rekening harus berisi 10–20 digit angka.");
        return false;
      }
    } else {
      if (len < 10 || len > 13) {
        showToast("Nomor telepon / ID harus berisi 10–13 digit angka.");
        return false;
      }
    }
    if (!formData.amount || formData.amount <= 0) {
      showToast("Nominal transfer wajib lebih dari Rp0.");
      return false;
    }
    if (!formData.category) {
      showToast("Kategori transaksi wajib dipilih.");
      return false;
    }
    return true;
  };

  // Trigger inquiry nama jika target number valid
  const handleInquiry = async () => {
    if (!validateForm()) return false;

    setInquiryLoading(true);
    try {
      const res = await fetch("/api/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "inquire",
          userId,
          destinationType,
          provider: formData.provider,
          targetNumber: formData.targetNumber,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error || "Nomor tujuan tidak valid atau belum terdaftar.");
        return false;
      }
      if (json.success && json.data?.recipientName) {
        setFormData((prev) => ({
          ...prev,
          recipientName: json.data.recipientName,
        }));
        return true;
      }
    } catch (err: any) {
      console.warn("Inquiry error:", err);
      showToast(err.message || "Gagal memverifikasi nomor tujuan");
      return false;
    } finally {
      setInquiryLoading(false);
    }
    return false;
  };

  const handleActionSingle = async () => {
    const ok = await handleInquiry();
    if (ok) onProceedSingleSource();
  };

  const handleActionMulti = async () => {
    const ok = await handleInquiry();
    if (ok) onProceedMultiPayment();
  };

  const handleActionUlet = async () => {
    const ok = await handleInquiry();
    if (ok) onProceedUlet();
  };

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* In-flow Back Button (WF 9) */}
      <button
        type="button"
        onClick={onBack}
        className="page-back inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border border-[#dce9df] bg-[#f3f8f1] hover:bg-[#eaf5e5] text-xs font-bold text-[#276445] transition-all cursor-pointer mb-2"
      >
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
          <path d="m15 18-6-6 6-6" />
        </svg>
        <span>Ganti Tujuan</span>
      </button>

      {/* Form Fields (WF 9: Single Vertical Column) */}
      <div className="space-y-3.5">
        {/* Provider Dropdown (Untuk Bank & E-Wallet) */}
        {(isBank || isEwallet) && (
          <div className="field">
            <label className="block text-xs font-bold text-[#244b50] mb-1.5">
              {isBank ? "Bank tujuan" : "E-Wallet tujuan"}
            </label>
            <select
              value={formData.provider}
              onChange={(e) =>
                setFormData({
                  ...formData,
                  provider: e.target.value,
                  recipientName: "",
                })
              }
              className="control w-full h-11 px-3.5 rounded-xl border border-[#d8e5dd] bg-white text-xs font-medium text-[#163e43] focus:outline-none focus:border-[#7ed957] focus:ring-2 focus:ring-[#7ed957]/20"
            >
              <option value="">{isBank ? "Pilih bank tujuan" : "Pilih e-wallet tujuan"}</option>
              {isBank
                ? banks.map((b) => (
                    <option key={b.id} value={b.code}>
                      {b.name}
                    </option>
                  ))
                : ewallets.map((e) => (
                    <option key={e.id} value={e.code}>
                      {e.name}
                    </option>
                  ))}
            </select>
          </div>
        )}

        {/* Nomor Rekening / Telepon / ID Tujuan */}
        <div className="field">
          <label className="block text-xs font-bold text-[#244b50] mb-1.5">
            {isBank
              ? "Nomor rekening tujuan"
              : isEwallet
              ? "Nomor telepon tujuan"
              : "Nomor telepon / ID U-LET"}
          </label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={isBank ? 20 : 13}
            placeholder={
              isBank
                ? "Masukkan nomor rekening (10-20 digit)"
                : isEwallet
                ? "Masukkan nomor telepon tujuan (10-13 digit)"
                : "Masukkan nomor telepon / ID tujuan (10-13 digit)"
            }
            value={formData.targetNumber}
            onChange={(e) =>
              setFormData({
                ...formData,
                targetNumber: e.target.value.replace(/\D/g, ""),
                recipientName: isTargetUlet ? "" : formData.recipientName,
              })
            }
            className="control w-full h-11 px-3.5 rounded-xl border border-[#d8e5dd] bg-white text-xs font-medium text-[#163e43] focus:outline-none focus:border-[#7ed957] focus:ring-2 focus:ring-[#7ed957]/20"
          />
          <small className="block text-[10px] text-[#829592] mt-1">
            {isBank
              ? "Masukkan 10–20 digit nomor rekening bank."
              : isTargetUlet
              ? "Hanya dapat mengirim ke nomor telepon yang sudah terdaftar di U-LET (10–13 digit)."
              : "Masukkan 10–13 digit nomor telepon tujuan."}
          </small>

          {isTargetUlet && uletLookupState.status === "checking" && (
            <div className="mt-2 px-3 py-2 rounded-xl bg-[#f3f8f1] border border-[#dce9df] text-[11px] font-semibold text-[#476b5b]">
              Memeriksa akun U-LET terdaftar...
            </div>
          )}

          {isTargetUlet && uletLookupState.status === "found" && uletLookupState.name && (
            <div className="mt-2 px-3.5 py-2.5 rounded-xl bg-[#eefaf0] border border-[#b9e6c1] flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#d9f3df] text-[#165b33] font-extrabold text-xs grid place-items-center shrink-0 overflow-hidden">
                  {uletLookupState.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={uletLookupState.photoUrl}
                      alt={uletLookupState.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    uletLookupState.name
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((n) => n[0]?.toUpperCase() || "")
                      .join("") || "U"
                  )}
                </span>
                <div className="min-w-0">
                  <span className="block text-[10px] font-bold uppercase tracking-wide text-[#009339]">
                    Akun U-LET Terdaftar
                  </span>
                  <b className="block text-xs font-extrabold text-[#022f3a] truncate">
                    {uletLookupState.name}
                  </b>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-[#7ed957]/25 px-2.5 py-0.5 text-[10px] font-extrabold text-[#165b33]">
                Terverifikasi
              </span>
            </div>
          )}

          {isTargetUlet && uletLookupState.status === "error" && (
            <div className="mt-2 px-3.5 py-2.5 rounded-xl bg-[#fff3f2] border border-[#f5c7c4] text-[11px] font-bold text-[#c63b34]">
              {uletLookupState.message}
            </div>
          )}
        </div>

        {/* Nominal Transfer */}
        <div className="field">
          <label className="block text-xs font-bold text-[#244b50] mb-1.5">
            Nominal transfer
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-[#67807d]">
              Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              placeholder="50000"
              value={formData.amount > 0 ? formData.amount.toString() : ""}
              onChange={(e) => {
                const val = parseInt(e.target.value.replace(/\D/g, "") || "0", 10);
                setFormData({ ...formData, amount: val });
              }}
              className="control w-full h-11 pl-10 pr-3.5 rounded-xl border border-[#d8e5dd] bg-white text-xs font-bold text-[#022f3a] focus:outline-none focus:border-[#7ed957] focus:ring-2 focus:ring-[#7ed957]/20"
            />
          </div>
          <small className="block text-[10px] text-[#829592] mt-1">
            Tidak ada batas minimum nominal transaksi; nominal harus lebih dari Rp0.
          </small>
        </div>

        {/* Kategori Transaksi Dropdown */}
        <div className="field">
          <label className="block text-xs font-bold text-[#244b50] mb-1.5">
            Kategori Transaksi
          </label>
          <select
            value={formData.category}
            onChange={(e) =>
              setFormData({
                ...formData,
                category: e.target.value as any,
              })
            }
            className="control w-full h-11 px-3.5 rounded-xl border border-[#d8e5dd] bg-white text-xs font-medium text-[#163e43] focus:outline-none focus:border-[#7ed957] focus:ring-2 focus:ring-[#7ed957]/20"
          >
            {TRANSACTION_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Keterangan Catatan Pribadi (Maks 70 karakter) */}
        <div className="field">
          <div className="flex justify-between items-center mb-1.5">
            <label className="text-xs font-bold text-[#244b50]">Keterangan</label>
            <span className="text-[10px] text-[#91a29e]">Opsional ({formData.notes.length}/70)</span>
          </div>
          <input
            type="text"
            maxLength={70}
            placeholder="Tambahkan catatan pribadi"
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value.slice(0, 70) })}
            className="control w-full h-11 px-3.5 rounded-xl border border-[#d8e5dd] bg-white text-xs font-medium text-[#163e43] focus:outline-none focus:border-[#7ed957] focus:ring-2 focus:ring-[#7ed957]/20"
          />
        </div>

        {/* Keterangan Khusus Antar U-LET */}
        {isUlet && (
          <div className="p-3.5 rounded-xl bg-[#edf6eb] text-[#346d4d] text-xs leading-relaxed border border-[#dcebd7]">
            Transfer Antar U-LET otomatis menggunakan saldo internal dompet U-LET tanpa biaya administrasi.
          </div>
        )}
      </div>

      {/* Pilihan Metode Sumber Dana (Khusus Transfer Bank & E-Wallet: WF 9) */}
      {(isBank || isEwallet) && (
        <div className="funding-choice-grid grid grid-cols-2 gap-3.5 pt-4 border-t border-[#edf2ee]">
          <button
            type="button"
            disabled={inquiryLoading}
            onClick={handleActionSingle}
            className="funding-choice single min-h-[72px] rounded-2xl bg-[#7ed957] hover:bg-[#72cb4c] text-[#163d28] border border-[#75cb4e] p-3.5 flex items-center justify-center gap-2.5 font-heading font-bold text-xs sm:text-sm shadow-sm hover:shadow transition-all cursor-pointer"
          >
            <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect height="15" rx="2" width="18" x="3" y="5" />
              <path d="M3 8h18M16 14h2M7 5V3h10v2" />
            </svg>
            <span>Pilih Sumber Dana</span>
          </button>

          <button
            type="button"
            disabled={inquiryLoading}
            onClick={handleActionMulti}
            className="funding-choice multi min-h-[72px] rounded-2xl bg-[#009339] hover:bg-[#007f31] text-white border border-[#008332] p-3.5 flex items-center justify-center gap-2.5 font-heading font-bold text-xs sm:text-sm shadow-sm hover:shadow transition-all cursor-pointer"
          >
            <svg className="w-5 h-5 flex-shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M5 12h14M13 6l6 6-6 6M4 6h16M7 18h10" />
            </svg>
            <span>Multi-Payment</span>
          </button>
        </div>
      )}

      {/* Call-to-Action untuk Antar U-LET */}
      {isUlet && (
        <div className="pt-4 border-t border-[#edf2ee]">
          <button
            type="button"
            disabled={inquiryLoading}
            onClick={handleActionUlet}
            className="w-full py-3.5 px-4 rounded-xl font-bold text-xs sm:text-sm bg-[#7ed957] hover:bg-[#70c749] text-[#022f3a] shadow-sm transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            {inquiryLoading ? "Memvalidasi tujuan..." : "Lanjutkan"}
          </button>
        </div>
      )}
    </div>
  );
};
