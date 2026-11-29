"use client";

import React from "react";
import { ConnectedAccountItem } from "../types";
import { ProviderIconBadge } from "./AkunTertautGrid";

interface ModalKelolaAkunProps {
  account: ConnectedAccountItem;
  hiddenBalance: boolean;
  onClose: () => void;
  onAskUnlink: (account: ConnectedAccountItem) => void;
}

export const ModalKelolaAkun: React.FC<ModalKelolaAkunProps> = ({
  account,
  hiddenBalance,
  onClose,
  onAskUnlink,
}) => {
  const isUlet = account.id.toLowerCase() === "ulet";

  const formattedBal = new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(account.balance);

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

        {/* Header Modal (WF 7 Modal 3) */}
        <span className="text-[10px] tracking-[0.16em] font-extrabold text-[#009339] uppercase">
          MANAGE CONNECTION
        </span>
        <h2 className="font-heading font-extrabold text-xl text-[#022f3a] mt-1 mb-2">
          Kelola {account.name}
        </h2>
        <p className="text-xs text-[#7b8e90] leading-relaxed mb-4">
          Periksa informasi sumber dana dan status sinkronisasi. Kamu tetap dapat mencabut akses akun dari U-LET.
        </p>

        {/* Ringkasan Akun */}
        <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f9faf7] border border-[#e5ece5] mb-4">
          <div className="flex items-center gap-3">
            <ProviderIconBadge id={account.id} name={account.name} />
            <div>
              <b className="block text-xs font-bold text-[#022f3a]">{account.name}</b>
              <small className="block text-[11px] text-[#8b9b9c]">
                {account.account} • {account.kind}
              </small>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-[#e1f6d8] text-[#1e783a] flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-[#009339]" />
            Terhubung
          </span>
        </div>

        {/* Informasi Akun */}
        <div className="space-y-2 border-t border-b border-[#edf3ed] py-3.5 mb-4 text-xs">
          <div className="flex items-center justify-between py-1">
            <span className="text-[#71858a]">Saldo tersinkron</span>
            <b className="font-heading font-extrabold text-sm text-[#022f3a]">
              {hiddenBalance ? "••••••" : formattedBal}
            </b>
          </div>
          <div className="flex items-center justify-between py-1">
            <span className="text-[#71858a]">Sinkron terakhir</span>
            <b className="text-xs font-semibold text-[#022f3a]">{account.sync || "Baru saja"}</b>
          </div>
        </div>

        {/* Ketentuan Khusus Akun U-LET */}
        {isUlet && (
          <div className="p-3.5 rounded-xl bg-[#edf6eb] text-[#346d4d] text-[11px] leading-relaxed border border-[#dcebd7] mb-5">
            Dompet U-LET merupakan sumber dana internal pada tampilan ini dan tidak dapat dicabut dari daftar.
          </div>
        )}

        {/* Footer Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-3 px-4 rounded-xl border border-[#dce8de] text-xs font-bold text-[#022f3a] hover:bg-[#f7faf6] transition-all cursor-pointer"
          >
            Tutup
          </button>
          {!isUlet && (
            <button
              type="button"
              onClick={() => onAskUnlink(account)}
              className="flex-1 py-3 px-4 rounded-xl font-bold text-xs bg-[#fff0ef] hover:bg-[#ffe3e0] text-[#b5423d] border border-[#f5c6c4] transition-all cursor-pointer"
            >
              Cabut akses
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
