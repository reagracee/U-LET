"use client";

import React from "react";
import { ProviderItem } from "../types";
import { ProviderIconBadge } from "./AkunTertautGrid";

interface ModalPilihPenyediaProps {
  availableProviders: ProviderItem[];
  revokedProviderIds: Set<string>;
  onSelectProvider: (provider: ProviderItem) => void;
  onClose: () => void;
}

export const ModalPilihPenyedia: React.FC<ModalPilihPenyediaProps> = ({
  availableProviders,
  revokedProviderIds,
  onSelectProvider,
  onClose,
}) => {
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

        {/* Header Modal (WF 7 Modal 1) */}
        <span className="text-[10px] tracking-[0.16em] font-extrabold text-[#009339] uppercase">
          CONNECT YOUR MONEY
        </span>
        <h2 className="font-heading font-extrabold text-xl text-[#022f3a] mt-1 mb-2">
          Tambah Sumber Dana
        </h2>
        <p className="text-xs text-[#7b8e90] leading-relaxed mb-5">
          Pilih penyedia yang ingin dihubungkan ke U-LET. Jika akses akun pernah dicabut, kamu dapat
          menautkannya kembali dari daftar ini.
        </p>

        {/* Daftar Penyedia Vertikal */}
        <div className="space-y-2.5 mb-5">
          {availableProviders.length === 0 ? (
            <div className="p-4 rounded-xl bg-[#f7faf5] border border-[#e1ebe1] text-center text-xs text-[#71858a]">
              Semua penyedia pada daftar ini sudah terhubung.
            </div>
          ) : (
            availableProviders.map((provider) => {
              const isReconnect = revokedProviderIds.has(provider.id);
              return (
                <button
                  key={provider.id}
                  type="button"
                  onClick={() => onSelectProvider(provider)}
                  className="w-full flex items-center justify-between p-3.5 border border-[#e1ebe1] hover:border-[#80c98d] bg-[#fbfdf9] hover:bg-[#f2faee] rounded-2xl transition-all text-left group cursor-pointer shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <ProviderIconBadge id={provider.id} name={provider.name} />
                    <div>
                      <b className="block text-xs font-bold text-[#022f3a]">{provider.name}</b>
                      <small className="block text-[11px] text-[#8b9b9c] mt-0.5">
                        {provider.kind} •{" "}
                        <span className={isReconnect ? "text-[#009339] font-semibold" : ""}>
                          {isReconnect ? "Hubungkan kembali akun" : "Hubungkan sumber dana"}
                        </span>
                      </small>
                    </div>
                  </div>

                  <div className="w-7 h-7 rounded-lg bg-white border border-[#dce8de] group-hover:border-[#009339] group-hover:bg-[#7ed957] text-[#022f3a] flex items-center justify-center transition-all">
                    <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Catatan Persetujuan Eksplisit */}
        <div className="p-3.5 rounded-xl bg-[#edf6eb] text-[#3b7450] text-[11px] leading-relaxed border border-[#dcebd7]">
          Akun baru hanya ditambahkan setelah kamu memberikan persetujuan eksplisit. Kredensial PIN/OTP Anda tidak
          pernah diminta maupun disimpan di U-LET.
        </div>
      </div>
    </div>
  );
};
