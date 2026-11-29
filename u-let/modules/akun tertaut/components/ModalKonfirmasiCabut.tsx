"use client";

import React, { useState } from "react";
import { ConnectedAccountItem } from "../types";

interface ModalKonfirmasiCabutProps {
  account: ConnectedAccountItem;
  onBackToManage: () => void;
  onConfirmUnlink: (account: ConnectedAccountItem) => Promise<void>;
}

export const ModalKonfirmasiCabut: React.FC<ModalKonfirmasiCabutProps> = ({
  account,
  onBackToManage,
  onConfirmUnlink,
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUnlink = async () => {
    setIsSubmitting(true);
    try {
      await onConfirmUnlink(account);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-50 bg-[#011d23]/50 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[460px] bg-white rounded-[24px] shadow-2xl p-6 relative animate-scaleUp">
        {/* Tombol Tutup / Kembali */}
        <button
          type="button"
          onClick={onBackToManage}
          aria-label="Kembali"
          className="absolute right-5 top-5 w-8 h-8 rounded-xl bg-[#f1f5ef] hover:bg-[#e4ece2] text-[#5e7779] flex items-center justify-center font-bold text-lg transition-colors cursor-pointer"
        >
          ×
        </button>

        {/* Warning Icon (WF 7 Modal 4) */}
        <div className="w-12 h-12 rounded-2xl bg-[#fff0ef] text-[#b5423d] border border-[#fbd4d2] flex items-center justify-center mb-3">
          <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 9v4m0 4h.01M10.3 3.9 2.8 17.1A2 2 0 0 0 4.5 20h15a2 2 0 0 0 1.7-2.9L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          </svg>
        </div>

        {/* Header dan Informasi Konfirmasi */}
        <span className="text-[10px] tracking-[0.16em] font-extrabold text-[#b5423d] uppercase">
          KONFIRMASI AKSES
        </span>
        <h2 className="font-heading font-extrabold text-xl text-[#022f3a] mt-1 mb-2">
          Cabut akses {account.name}?
        </h2>
        <p className="text-xs text-[#71858a] leading-relaxed mb-6">
          Akun ini akan dihapus dari daftar sumber dana U-LET. Saldo pada penyedia asal tidak akan berubah.
          Kamu dapat menghubungkannya kembali melalui tombol <b>Tambah Sumber Dana</b>.
        </p>

        {/* Footer Actions */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            disabled={isSubmitting}
            onClick={onBackToManage}
            className="flex-1 py-3 px-4 rounded-xl border border-[#dce8de] text-xs font-bold text-[#022f3a] hover:bg-[#f7faf6] transition-all cursor-pointer"
          >
            Batal
          </button>
          <button
            type="button"
            disabled={isSubmitting}
            onClick={handleUnlink}
            className="flex-1 py-3 px-4 rounded-xl font-bold text-xs bg-[#e75d58] hover:bg-[#d64a45] text-white shadow-[0_4px_14px_rgba(231,93,88,0.3)] transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            {isSubmitting ? "Mencabut akses..." : "Ya, cabut akses"}
          </button>
        </div>
      </div>
    </div>
  );
};
