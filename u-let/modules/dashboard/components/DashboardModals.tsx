"use client";

import React, { useState } from "react";
import { UletLoader } from "@/components/brand";
import { ConnectedEwalletItem, DashboardModalType, UserProfile } from "../types";

interface DashboardModalsProps {
  activeModal: DashboardModalType;
  onClose: () => void;
  user: UserProfile;
  ewallets: ConnectedEwalletItem[];
  onExecuteTransaction: (data: {
    jenisTransaksi: "KIRIM" | "TOP_UP" | "QRIS" | "PPOB";
    metodeAtauTujuan: string;
    nominal: number;
    arahArusDana: "IN" | "OUT";
    pin?: string;
  }) => Promise<void>;
  onConnectEwallet: (data: {
    namaProvider: string;
    nomorAkunEwallet: string;
    saldoAwal: number;
  }) => Promise<void>;
  onShowToast: (msg: string) => void;
}

export const DashboardModals: React.FC<DashboardModalsProps> = ({
  activeModal,
  onClose,
  user,
  ewallets,
  onExecuteTransaction,
  onConnectEwallet,
  onShowToast,
}) => {
  // Local state for Connect E-Wallet Modal
  const [selectedProvider, setSelectedProvider] = useState("DANA");
  const [providerPhone, setProviderPhone] = useState(user.nomorHp || "081291998087");
  const [initialBalance, setInitialBalance] = useState<number>(500000);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (activeModal !== "vault" && activeModal !== "notifications") return null;

  // Handle Connect E-Wallet Submit
  const handleConnectWalletSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onConnectEwallet({
        namaProvider: selectedProvider,
        nomorAkunEwallet: providerPhone,
        saldoAwal: Number(initialBalance),
      });
      onClose();
    } catch (err: any) {
      onShowToast(err.message || "Gagal menghubungkan e-wallet");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#011d23]/50 backdrop-blur-xs animate-fadeIn">
      {/* Modal Dialog Card */}
      <div className="relative w-full max-w-md bg-white border border-[#e2ece1] rounded-3xl p-6 shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute top-5 right-5 w-8 h-8 rounded-xl bg-[#f1f5ef] text-[#5e7779] hover:bg-[#e4ede1] hover:text-[#022f3a] grid place-items-center transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>

        {/* 1. MODAL QRIS (US-11: Di-handle oleh QrisRecommendationModal) */}

        {/* 2. MODAL TOP UP (US-10: Di-handle oleh TopupContainer) */}

        {/* 3. MODAL TRANSFER (US-09: Di-handle oleh TransferContainer) */}

        {/* 4. MODAL AKUN TERTAUT / E-WALLET VAULT (AC-07, BR-03) */}
        {activeModal === "vault" && (
          <div>
            <span className="text-[10px] font-black uppercase text-[#009339] tracking-widest">
              VAULT AGGREGATOR
            </span>
            <h2 className="text-xl font-bold text-[#022f3a] font-display mt-0.5 mb-1.5">
              Kelola E-Wallet Tertaut
            </h2>
            <p className="text-xs text-[#71858a] mb-4">
              Status koneksi dompet digital terintegrasi melalui standar SNAP BI OAuth.
            </p>

            {/* List e-wallets */}
            <div className="space-y-2.5 mb-5 max-h-56 overflow-y-auto">
              {ewallets.map((w) => (
                <div
                  key={w.id}
                  className="p-3 rounded-xl border border-[#e1eae1] bg-[#fbfdf9] flex items-center justify-between"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#e5f4dd] text-[#28794a] font-black text-xs grid place-items-center">
                      {w.namaProvider[0]}
                    </span>
                    <div>
                      <b className="block text-xs font-bold text-[#022f3a]">{w.namaProvider}</b>
                      <small className="block text-[10px] text-[#869698]">
                        {w.nomorAkunEwallet}
                      </small>
                    </div>
                  </div>
                  <div className="text-right">
                    <b className="block text-xs font-bold text-[#009339]">
                      Rp {w.saldoSaatIni.toLocaleString("id-ID")}
                    </b>
                    <span className="text-[9px] font-bold text-[#1e783a] bg-[#e1f6d8] px-1.5 py-0.5 rounded">
                      {w.statusKoneksi}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Form Tambah E-Wallet Baru */}
            <form onSubmit={handleConnectWalletSubmit} className="pt-4 border-t border-[#edf2ed] space-y-3">
              <strong className="block text-xs text-[#022f3a] font-bold">
                Hubungkan Akun E-Wallet Baru
              </strong>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-[#49656a] mb-1">
                    Provider
                  </label>
                  <select
                    value={selectedProvider}
                    onChange={(e) => setSelectedProvider(e.target.value)}
                    className="w-full border border-[#dce8de] rounded-lg px-2.5 py-1.5 text-xs text-[#022f3a] bg-white outline-none"
                  >
                    <option value="DANA">DANA</option>
                    <option value="GoPay">GoPay</option>
                    <option value="OVO">OVO</option>
                    <option value="ShopeePay">ShopeePay</option>
                    <option value="LinkAja">LinkAja</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#49656a] mb-1">
                    Saldo Awal (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={50000}
                    value={initialBalance}
                    onChange={(e) => setInitialBalance(Number(e.target.value))}
                    className="w-full border border-[#dce8de] rounded-lg px-2.5 py-1.5 text-xs text-[#022f3a] bg-white outline-none"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 rounded-xl font-bold text-xs bg-[#022f3a] hover:bg-[#063c43] text-white transition-all shadow-sm flex items-center justify-center"
              >
                {isSubmitting ? (
                  <UletLoader
                    variant="inline"
                    size="sm"
                    tone="on-dark"
                    label="Menghubungkan..."
                  />
                ) : (
                  `Otorisasi & Hubungkan ${selectedProvider}`
                )}
              </button>
            </form>
          </div>
        )}

        {/* 5. MODAL NOTIFIKASI */}
        {activeModal === "notifications" && (
          <div>
            <span className="text-[10px] font-black uppercase text-[#009339] tracking-widest">
              NOTIFIKASI
            </span>
            <h2 className="text-xl font-bold text-[#022f3a] font-display mt-0.5 mb-1.5">
              Pusat Notifikasi
            </h2>
            <div className="divide-y divide-[#edf2ed] my-4 max-h-72 overflow-y-auto">
              <div className="py-3">
                <span className="text-[10px] font-bold text-[#009339] bg-[#e1f6d8] px-1.5 py-0.5 rounded">
                  Keamanan
                </span>
                <b className="block text-xs font-bold text-[#022f3a] mt-1">
                  Login Terdeteksi dari Perangkat Tepercaya
                </b>
                <small className="block text-[10px] text-[#869698] mt-0.5">
                  Sesi aktif diperbarui. Perangkat ini aman.
                </small>
              </div>

              <div className="py-3">
                <span className="text-[10px] font-bold text-[#b47732] bg-[#fff0dc] px-1.5 py-0.5 rounded">
                  Langganan
                </span>
                <b className="block text-xs font-bold text-[#022f3a] mt-1">
                  Netflix Subscription Jatuh Tempo 2 Hari Lagi
                </b>
                <small className="block text-[10px] text-[#869698] mt-0.5">
                  Pastikan saldo akun tertaut mencukupi untuk autodebit.
                </small>
              </div>

              <div className="py-3">
                <span className="text-[10px] font-bold text-[#186a47] bg-[#e7f5de] px-1.5 py-0.5 rounded">
                  Transaksi
                </span>
                <b className="block text-xs font-bold text-[#022f3a] mt-1">
                  Sinkronisasi Saldo Sukses
                </b>
                <small className="block text-[10px] text-[#869698] mt-0.5">
                  5 e-wallet berhasil diagregasi dalam vault.
                </small>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardModals;
