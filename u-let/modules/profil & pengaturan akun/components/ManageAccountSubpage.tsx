"use client";

import React, { useState } from "react";
import { UserProfileData, ChangePinInput } from "../types";
import { changePinSchema } from "../schemas/profile.schema";
import {
  Smartphone,
  KeyRound,
  Trash2,
  AlertTriangle,
  Eye,
  EyeOff,
  X,
  Lock,
  RefreshCw,
  CheckCircle2,
} from "lucide-react";

interface ManageAccountSubpageProps {
  profile: UserProfileData;
  onChangePin: (data: ChangePinInput) => Promise<{ success: boolean; message?: string }>;
  onDeleteAccount: (pin: string) => Promise<{ success: boolean; message?: string }>;
  onBack: () => void;
}

export const ManageAccountSubpage: React.FC<ManageAccountSubpageProps> = ({
  profile,
  onChangePin,
  onDeleteAccount,
  onBack,
}) => {
  // Ubah PIN Splash State (WF 6)
  const [showPinSplash, setShowPinSplash] = useState(false);
  const [pinForm, setPinForm] = useState<ChangePinInput>({
    pinLama: "",
    pinBaru: "",
    konfirmasiPinBaru: "",
  });
  const [showPinLama, setShowPinLama] = useState(false);
  const [showPinBaru, setShowPinBaru] = useState(false);
  const [showPinKonfirm, setShowPinKonfirm] = useState(false);
  const [pinErrors, setPinErrors] = useState<Record<string, string>>({});
  const [pinSuccessMsg, setPinSuccessMsg] = useState<string | null>(null);
  const [isChangingPin, setIsChangingPin] = useState(false);

  // Hapus Akun Dialog State (WF 6)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deletePin, setDeletePin] = useState("");
  const [showDeletePin, setShowDeletePin] = useState(false);
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Eksekusi Ubah PIN Masuk
  const handleSubmitPinChange = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = changePinSchema.safeParse(pinForm);
    if (!result.success) {
      const errMap: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) errMap[err.path[0] as string] = err.message;
      });
      setPinErrors(errMap);
      return;
    }

    setPinErrors({});
    setIsChangingPin(true);
    const res = await onChangePin(pinForm);
    setIsChangingPin(false);

    if (res.success) {
      setPinSuccessMsg(res.message || "PIN keamanan berhasil diubah!");
      setTimeout(() => {
        setShowPinSplash(false);
        setPinSuccessMsg(null);
        setPinForm({ pinLama: "", pinBaru: "", konfirmasiPinBaru: "" });
      }, 1500);
    } else {
      setPinErrors({ pinLama: res.message || "Gagal mengubah PIN" });
    }
  };

  // Eksekusi Hapus Akun Permanen
  const handleConfirmDelete = async () => {
    if (!deleteConfirmed) {
      setDeleteError("Anda wajib menyetujui konfirmasi penghapusan data permanen.");
      return;
    }
    if (deletePin.length !== 6 || !/^\d{6}$/.test(deletePin)) {
      setDeleteError("Masukkan 6 digit PIN keamanan untuk konfirmasi penghapusan.");
      return;
    }

    setIsDeleting(true);
    setDeleteError(null);
    const res = await onDeleteAccount(deletePin);
    setIsDeleting(false);

    if (!res.success) {
      setDeleteError(res.message || "PIN tidak sesuai. Penghapusan dibatalkan.");
    }
  };

  return (
    <div className="relative animate-fadeIn">
      {/* Konten Utama Kelola Akun */}
      <div
        className={`space-y-6 max-w-2xl mx-auto pb-12 ${
          showPinSplash || showDeleteDialog ? "filter blur-sm pointer-events-none" : ""
        }`}
      >
        {/* Page Heading (WF 6: Eyebrow: ACCOUNT MANAGEMENT, Judul: Kelola Akun, Subtitle) */}
        <div>
          <span className="text-[10px] tracking-[0.16em] uppercase font-extrabold text-[#009339] block mb-1">
            ACCOUNT MANAGEMENT
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#022f3a] font-['Raleway'] leading-tight">
            Kelola Akun
          </h1>
          <p className="text-xs text-[#71858a] mt-0.5">
            Atur nomor HP aktif terdaftar dan konfigurasi keamanan akun Anda.
          </p>
        </div>

        {/* Section 1 & 2: Pengaturan Akun & Keamanan */}
        <div className="rounded-2xl bg-white border border-[#dce8de] shadow-sm overflow-hidden divide-y divide-[#edf4ec]">
          {/* Section 1: Nomor HP Aktif (WF 6: Lebar penuh, label, keterangan, no HP di sisi kanan) */}
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="w-10 h-10 rounded-xl bg-[#e4f4de] text-[#287446] grid place-items-center shrink-0">
                <Smartphone className="w-5 h-5 stroke-[2.2]" />
              </span>
              <div>
                <strong className="block text-sm font-bold text-[#022f3a]">
                  Nomor HP aktif
                </strong>
                <small className="text-xs text-[#71858a] block mt-0.5">
                  Digunakan untuk pengiriman kode OTP transaksi dan keamanan akun utama.
                </small>
              </div>
            </div>

            <div className="self-end sm:self-auto px-3.5 py-1.5 rounded-xl bg-[#f5faf2] border border-[#dce8de] text-xs font-mono font-bold text-[#022f3a]">
              {profile.nomorHp}
            </div>
          </div>

          {/* Section 2: Ubah PIN Masuk (WF 6: Lebar penuh, label, info 6 digit, tombol Ubah PIN di sisi kanan) */}
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <span className="w-10 h-10 rounded-xl bg-[#e1eff0] text-[#286674] grid place-items-center shrink-0">
                <KeyRound className="w-5 h-5 stroke-[2.2]" />
              </span>
              <div>
                <strong className="block text-sm font-bold text-[#022f3a]">
                  Ubah PIN Masuk
                </strong>
                <small className="text-xs text-[#71858a] block mt-0.5">
                  PIN keamanan enam digit untuk autentikasi transaksi dan login akun.
                </small>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowPinSplash(true);
                setPinErrors({});
                setPinSuccessMsg(null);
              }}
              className="self-end sm:self-auto px-4 py-2 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer active:scale-95 whitespace-nowrap"
            >
              Ubah PIN →
            </button>
          </div>
        </div>

        {/* Section 3: Hapus Akun (WF 6: Card terpisah full width, treatment merah, dialog konfirmasi) */}
        <div className="p-5 sm:p-6 rounded-2xl border border-[#f0d8d5] bg-gradient-to-r from-white to-[#fffafa] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <span className="w-10 h-10 rounded-xl bg-[#fff0ee] text-[#c24b48] grid place-items-center shrink-0">
              <Trash2 className="w-5 h-5 stroke-[2.2]" />
            </span>
            <div>
              <strong className="block text-sm font-bold text-[#a93b39]">
                Hapus Akun
              </strong>
              <small className="text-xs text-[#8a7775] block mt-0.5 max-w-md">
                Menghapus akun U-LET Anda secara permanen. Seluruh riwayat dan saldo akan terhapus.
              </small>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setShowDeleteDialog(true);
              setDeletePin("");
              setDeleteConfirmed(false);
              setDeleteError(null);
            }}
            className="self-end sm:self-auto px-4 py-2 rounded-xl border border-[#e9bdb8] bg-white text-[#b23e3a] hover:bg-[#fff0ee] text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer active:scale-95 whitespace-nowrap"
          >
            Hapus Akun
          </button>
        </div>

        {/* Tombol Kembali ke Halaman Utama Profil */}
        <div className="pt-2">
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-bold text-[#556e71] hover:text-[#022f3a] transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <span>← Kembali ke Profil Utama</span>
          </button>
        </div>
      </div>

      {/* SPLASH SCREEN UBAH PIN (WF 6: Overlay di Atas Halaman Kelola Akun, Blur Background) */}
      {showPinSplash && (
        <div className="fixed inset-0 z-50 bg-[#042224]/40 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#e1ece1] p-6 sm:p-8 relative animate-scaleUp max-h-[92vh] overflow-y-auto">
            {/* Tombol Tutup */}
            <button
              type="button"
              onClick={() => setShowPinSplash(false)}
              className="absolute top-5 right-5 w-8 h-8 rounded-xl border border-[#e4ece5] text-[#64807b] hover:bg-[#f3f9f1] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Eyebrow & Judul */}
            <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase block mb-1">
              SECURITY PIN
            </span>
            <h2 className="text-xl sm:text-2xl font-black font-['Raleway'] text-[#022f3a] tracking-tight">
              Ubah PIN Keamanan
            </h2>
            <p className="text-xs text-[#718784] mt-1 mb-5 leading-relaxed">
              Masukkan PIN saat ini lalu tentukan 6 digit PIN baru untuk menjaga akun Anda.
            </p>

            {pinSuccessMsg ? (
              <div className="p-4 rounded-xl bg-[#eaf8e5] border border-[#c3e6be] text-center space-y-2 animate-fadeIn">
                <CheckCircle2 className="w-10 h-10 text-[#009339] mx-auto" />
                <p className="text-xs text-[#276b42] font-bold">{pinSuccessMsg}</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitPinChange} className="space-y-4">
                {/* Field 1: PIN Saat Ini */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#022f3a] block">PIN Saat Ini</label>
                  <div className="relative">
                    <input
                      type={showPinLama ? "text" : "password"}
                      maxLength={6}
                      inputMode="numeric"
                      value={pinForm.pinLama}
                      onChange={(e) =>
                        setPinForm({ ...pinForm, pinLama: e.target.value.replace(/[^0-9]/g, "") })
                      }
                      className="w-full px-4 py-3 pr-11 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs font-mono font-bold text-[#022f3a] tracking-widest focus:border-[#7ed957] focus:outline-none"
                      placeholder="••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPinLama(!showPinLama)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#738987] hover:text-[#022f3a] cursor-pointer"
                    >
                      {showPinLama ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {pinErrors.pinLama && (
                    <small className="text-[11px] text-[#bd4a44] block font-medium">
                      {pinErrors.pinLama}
                    </small>
                  )}
                </div>

                {/* Field 2: PIN Baru */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#022f3a] block">PIN Baru (6 Digit)</label>
                  <div className="relative">
                    <input
                      type={showPinBaru ? "text" : "password"}
                      maxLength={6}
                      inputMode="numeric"
                      value={pinForm.pinBaru}
                      onChange={(e) =>
                        setPinForm({ ...pinForm, pinBaru: e.target.value.replace(/[^0-9]/g, "") })
                      }
                      className="w-full px-4 py-3 pr-11 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs font-mono font-bold text-[#022f3a] tracking-widest focus:border-[#7ed957] focus:outline-none"
                      placeholder="••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPinBaru(!showPinBaru)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#738987] hover:text-[#022f3a] cursor-pointer"
                    >
                      {showPinBaru ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {pinErrors.pinBaru && (
                    <small className="text-[11px] text-[#bd4a44] block font-medium">
                      {pinErrors.pinBaru}
                    </small>
                  )}
                </div>

                {/* Field 3: Konfirmasi PIN Baru */}
                <div className="space-y-1">
                  <label className="text-xs font-bold text-[#022f3a] block">Konfirmasi PIN Baru</label>
                  <div className="relative">
                    <input
                      type={showPinKonfirm ? "text" : "password"}
                      maxLength={6}
                      inputMode="numeric"
                      value={pinForm.konfirmasiPinBaru}
                      onChange={(e) =>
                        setPinForm({
                          ...pinForm,
                          konfirmasiPinBaru: e.target.value.replace(/[^0-9]/g, ""),
                        })
                      }
                      className="w-full px-4 py-3 pr-11 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs font-mono font-bold text-[#022f3a] tracking-widest focus:border-[#7ed957] focus:outline-none"
                      placeholder="••••••"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPinKonfirm(!showPinKonfirm)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#738987] hover:text-[#022f3a] cursor-pointer"
                    >
                      {showPinKonfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {pinErrors.konfirmasiPinBaru && (
                    <small className="text-[11px] text-[#bd4a44] block font-medium">
                      {pinErrors.konfirmasiPinBaru}
                    </small>
                  )}
                </div>

                <p className="text-[10px] text-[#8b9c98] text-center italic pt-1">
                  (PIN demo default: <b>123456</b>)
                </p>

                {/* Tombol Aksi */}
                <div className="pt-4 space-y-2">
                  <button
                    type="submit"
                    disabled={isChangingPin}
                    className="w-full py-3 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-black transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                  >
                    {isChangingPin ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Menyimpan PIN...</span>
                      </>
                    ) : (
                      <span>Simpan PIN Baru</span>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowPinSplash(false)}
                    className="w-full py-2.5 rounded-xl border border-[#dce8de] text-[#62777a] hover:bg-[#f8fbf6] text-xs font-bold transition-colors cursor-pointer"
                  >
                    Batal
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* DIALOG KONFIRMASI HAPUS AKUN (WF 6, BR-03) */}
      {showDeleteDialog && (
        <div className="fixed inset-0 z-50 bg-[#042224]/40 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-[#f0d8d5] p-6 sm:p-8 text-center space-y-4 animate-scaleUp">
            {/* Warning Icon */}
            <div className="w-14 h-14 mx-auto rounded-2xl bg-[#fff0ee] text-[#bd4a44] grid place-items-center">
              <AlertTriangle className="w-7 h-7 stroke-[2.2]" />
            </div>

            <h2 className="text-xl sm:text-2xl font-black font-['Raleway'] text-[#022f3a]">
              Hapus Akun U-LET?
            </h2>

            <p className="text-xs text-[#718482] leading-relaxed max-w-sm mx-auto">
              Tindakan ini bersifat <b className="text-red-700">permanen</b> dan tidak dapat dibatalkan. Seluruh riwayat transaksi, pengaturan akun, dan koneksi dompet digital akan dihapus dari sistem.
            </p>

            {/* Checkbox Konfirmasi Eksplisit */}
            <label className="flex items-start gap-2.5 text-left text-xs text-[#526a6d] p-3 rounded-xl bg-[#fff5f4] border border-[#f8d0cc] cursor-pointer">
              <input
                type="checkbox"
                checked={deleteConfirmed}
                onChange={(e) => setDeleteConfirmed(e.target.checked)}
                className="mt-0.5 rounded accent-[#bd4a44]"
              />
              <span>Saya memahami bahwa tindakan penghapusan akun ini tidak dapat dibatalkan.</span>
            </label>

            {/* PIN Keamanan Konfirmasi */}
            <div className="text-left space-y-1">
              <label className="text-xs font-bold text-[#022f3a] block">
                Masukkan PIN Keamanan untuk Konfirmasi
              </label>
              <div className="relative">
                <input
                  type={showDeletePin ? "text" : "password"}
                  maxLength={6}
                  inputMode="numeric"
                  value={deletePin}
                  onChange={(e) => setDeletePin(e.target.value.replace(/[^0-9]/g, ""))}
                  className="w-full px-4 py-2.5 pr-11 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs font-mono font-bold text-[#022f3a] tracking-widest focus:border-[#bd4a44] focus:outline-none"
                  placeholder="••••••"
                />
                <button
                  type="button"
                  onClick={() => setShowDeletePin(!showDeletePin)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#738987] hover:text-[#022f3a] cursor-pointer"
                >
                  {showDeletePin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {deleteError && (
              <p className="text-xs text-red-600 font-semibold animate-shake">{deleteError}</p>
            )}

            {/* Tombol Aksi Hapus Akun */}
            <div className="pt-2 flex flex-col sm:flex-row gap-2.5 justify-center">
              <button
                type="button"
                onClick={() => setShowDeleteDialog(false)}
                className="w-full sm:w-1/2 py-2.5 px-4 rounded-xl border border-[#dce7de] bg-white text-[#506d6c] text-xs font-bold hover:bg-[#f6faf4] transition-all cursor-pointer"
              >
                Tidak, kembali
              </button>

              <button
                type="button"
                disabled={!deleteConfirmed || deletePin.length !== 6 || isDeleting}
                onClick={handleConfirmDelete}
                className="w-full sm:w-1/2 py-2.5 px-4 rounded-xl bg-[#bd4a44] text-white text-xs font-bold hover:bg-[#a93b39] transition-all shadow-md disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
              >
                {isDeleting ? "Menghapus Akun..." : "Ya, hapus akun"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageAccountSubpage;
