"use client";

import React, { useState } from "react";
import { X, Globe, Check, AlertTriangle, Send, LogOut } from "lucide-react";
import { LanguagePreference } from "../types";

interface ProfileModalsProps {
  activeModal: "terms" | "privacy" | "settings" | "help" | "language" | "logout" | "rating-complaint" | null;
  currentLanguage: LanguagePreference;
  onClose: () => void;
  onChangeLanguage: (lang: LanguagePreference) => void;
  onConfirmLogout: () => void;
  onSubmitRatingComplaint: (complaint: { kategori: string; catatan: string }) => void;
}

export const ProfileModals: React.FC<ProfileModalsProps> = ({
  activeModal,
  currentLanguage,
  onClose,
  onChangeLanguage,
  onConfirmLogout,
  onSubmitRatingComplaint,
}) => {
  // Local state for complaint modal
  const [complaintCategory, setComplaintCategory] = useState("Koneksi & Sinkronisasi Saldo");
  const [complaintNote, setComplaintNote] = useState("");
  const [complaintSubmitted, setComplaintSubmitted] = useState(false);

  // Local state for settings modal
  const [notifTransaksi, setNotifTransaksi] = useState(true);
  const [notifKeamanan, setNotifKeamanan] = useState(true);
  const [notifPromo, setNotifPromo] = useState(false);

  if (!activeModal) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#011d23]/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
      {/* 1. MODAL SYARAT & KETENTUAN */}
      {activeModal === "terms" && (
        <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#dce8de] overflow-hidden max-h-[85vh] flex flex-col animate-scaleUp">
          <div className="p-4 sm:p-5 border-b border-[#edf2ed] flex items-center justify-between bg-[#fbfdfa]">
            <div>
              <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase">LEGAL U-LET</span>
              <h3 className="text-base font-extrabold font-['Raleway'] text-[#022f3a]">Syarat &amp; Ketentuan</h3>
            </div>
            <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg bg-[#f1f5ef] text-[#5e7779] flex items-center justify-center hover:bg-[#e4ede1] cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-5 overflow-y-auto space-y-4 text-xs text-[#526a6d] leading-relaxed">
            <section className="space-y-1">
              <strong className="text-xs text-[#022f3a]">1. Ketentuan Umum Layanan</strong>
              <p>Platform U-LET menyediakan fasilitas agregasi dompet digital personal untuk memantau likuiditas dan mempermudah transaksi keuangan terpadu.</p>
            </section>
            <section className="space-y-1">
              <strong className="text-xs text-[#022f3a]">2. Keamanan Akun &amp; Kredensial</strong>
              <p>Pengguna bertanggung jawab penuh atas kerahasiaan 6-digit PIN keamanan dan token otorisasi perangkat yang digunakan.</p>
            </section>
            <section className="space-y-1">
              <strong className="text-xs text-[#022f3a]">3. Batasan Akun Personal (BR-01)</strong>
              <p>Layanan ditujukan semata-mata untuk penggunaan pribadi dan non-komersial. Akun unverified tunduk pada batas maksimal saldo Rp2.000.000.</p>
            </section>
          </div>
          <div className="p-4 border-t border-[#edf2ed] flex justify-end">
            <button type="button" onClick={onClose} className="px-5 py-2 rounded-xl bg-[#7ed957] text-[#022f3a] text-xs font-bold cursor-pointer">
              Saya Mengerti
            </button>
          </div>
        </div>
      )}

      {/* 2. MODAL KEBIJAKAN PRIVASI */}
      {activeModal === "privacy" && (
        <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#dce8de] overflow-hidden max-h-[85vh] flex flex-col animate-scaleUp">
          <div className="p-4 sm:p-5 border-b border-[#edf2ed] flex items-center justify-between bg-[#fbfdfa]">
            <div>
              <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase">PRIVASI &amp; PERLINDUNGAN DATA</span>
              <h3 className="text-base font-extrabold font-['Raleway'] text-[#022f3a]">Kebijakan Privasi</h3>
            </div>
            <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg bg-[#f1f5ef] text-[#5e7779] flex items-center justify-center hover:bg-[#e4ede1] cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-5 overflow-y-auto space-y-4 text-xs text-[#526a6d] leading-relaxed">
            <section className="space-y-1">
              <strong className="text-xs text-[#022f3a]">Prinsip Perlindungan Data Pribadi</strong>
              <p>U-LET memproses data pribadi (nama, nomor HP, email, foto KTP, dan biometrik wajah) semata-mata untuk pemenuhan verifikasi identitas e-KYC dan kepatuhan regulasi transaksi sistem pembayaran.</p>
            </section>
            <section className="space-y-1">
              <strong className="text-xs text-[#022f3a]">Enkripsi &amp; Sensor Informasi (Masking)</strong>
              <p>Seluruh kredensial kata sandi dan PIN diamankan menggunakan enkripsi bcrypt. Tampilan nomor HP dan email pada layar utama disensor secara otomatis demi privasi pengguna.</p>
            </section>
          </div>
          <div className="p-4 border-t border-[#edf2ed] flex justify-end">
            <button type="button" onClick={onClose} className="px-5 py-2 rounded-xl bg-[#7ed957] text-[#022f3a] text-xs font-bold cursor-pointer">
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* 3. MODAL PREFERENSI & PENGATURAN */}
      {activeModal === "settings" && (
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#dce8de] p-6 space-y-4 animate-scaleUp">
          <div className="flex items-center justify-between pb-3 border-b border-[#edf2ed]">
            <div>
              <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase">PREFERENSI</span>
              <h3 className="text-base font-extrabold font-['Raleway'] text-[#022f3a]">Pengaturan Notifikasi</h3>
            </div>
            <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg bg-[#f1f5ef] text-[#5e7779] flex items-center justify-center hover:bg-[#e4ede1] cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-3 pt-1 text-xs">
            <label className="flex items-center justify-between p-3 rounded-xl bg-[#f8fcf5] border border-[#e1eae0] cursor-pointer">
              <div>
                <strong className="block text-[#022f3a]">Notifikasi Transaksi</strong>
                <small className="text-[#71858a]">Pemberitahuan instan saat ada uang masuk/keluar</small>
              </div>
              <input type="checkbox" checked={notifTransaksi} onChange={(e) => setNotifTransaksi(e.target.checked)} className="accent-[#009339] w-4 h-4" />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[#f8fcf5] border border-[#e1eae0] cursor-pointer">
              <div>
                <strong className="block text-[#022f3a]">Peringatan Keamanan</strong>
                <small className="text-[#71858a]">Aktivitas login baru dan perubahan kredensial PIN</small>
              </div>
              <input type="checkbox" checked={notifKeamanan} onChange={(e) => setNotifKeamanan(e.target.checked)} className="accent-[#009339] w-4 h-4" />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-[#f8fcf5] border border-[#e1eae0] cursor-pointer">
              <div>
                <strong className="block text-[#022f3a]">Promo &amp; Rekomendasi Finansial</strong>
                <small className="text-[#71858a]">Tips smart budgeting dan penawaran mitra dompet digital</small>
              </div>
              <input type="checkbox" checked={notifPromo} onChange={(e) => setNotifPromo(e.target.checked)} className="accent-[#009339] w-4 h-4" />
            </label>
          </div>

          <div className="pt-3 flex justify-end">
            <button type="button" onClick={onClose} className="w-full py-2.5 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-bold transition-all cursor-pointer">
              Simpan Pengaturan
            </button>
          </div>
        </div>
      )}

      {/* 4. MODAL PUSAT BANTUAN (FAQ) */}
      {activeModal === "help" && (
        <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#dce8de] overflow-hidden max-h-[85vh] flex flex-col animate-scaleUp">
          <div className="p-4 sm:p-5 border-b border-[#edf2ed] flex items-center justify-between bg-[#fbfdfa]">
            <div>
              <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase">SUPPORT CENTER</span>
              <h3 className="text-base font-extrabold font-['Raleway'] text-[#022f3a]">Pusat Bantuan &amp; FAQ</h3>
            </div>
            <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg bg-[#f1f5ef] text-[#5e7779] flex items-center justify-center hover:bg-[#e4ede1] cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-5 overflow-y-auto space-y-3 text-xs text-[#526a6d]">
            <details className="p-3 rounded-xl border border-[#dce8de] bg-[#fbfdf9] open:bg-white" open>
              <summary className="font-bold text-[#022f3a] cursor-pointer">Bagaimana cara memperbarui informasi profil?</summary>
              <p className="mt-2 text-[#71858a] leading-relaxed">
                Pilih menu <b>Edit Profil</b> pada halaman Profil Saya. Anda dapat mengubah nama lengkap, nomor HP, dan memperbarui alamat email Anda.
              </p>
            </details>
            <details className="p-3 rounded-xl border border-[#dce8de] bg-[#fbfdf9] open:bg-white">
              <summary className="font-bold text-[#022f3a] cursor-pointer">Kenapa akun perlu diverifikasi KTP?</summary>
              <p className="mt-2 text-[#71858a] leading-relaxed">
                Verifikasi identitas KTP dan pemindaian wajah biometrik membuka limit penuh saldo hingga Rp20.000.000 dan mengaktifkan hak akses transfer dana serta tarik tunai.
              </p>
            </details>
            <details className="p-3 rounded-xl border border-[#dce8de] bg-[#fbfdf9] open:bg-white">
              <summary className="font-bold text-[#022f3a] cursor-pointer">Apa yang terjadi jika saya menghapus akun?</summary>
              <p className="mt-2 text-[#71858a] leading-relaxed">
                Penghapusan akun bersifat permanen. Seluruh data preferensi, integrasi e-wallet, dan sesi login browser akan dibersihkan secara tuntas.
              </p>
            </details>
          </div>
          <div className="p-4 border-t border-[#edf2ed] flex justify-end">
            <button type="button" onClick={onClose} className="px-5 py-2 rounded-xl bg-[#7ed957] text-[#022f3a] text-xs font-bold cursor-pointer">
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* 5. MODAL PILIHAN BAHASA (AC-06: Indonesia ID / English EN) */}
      {activeModal === "language" && (
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[#dce8de] p-6 space-y-4 animate-scaleUp">
          <div className="flex items-center justify-between pb-3 border-b border-[#edf2ed]">
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#009339]" />
              <h3 className="text-base font-extrabold font-['Raleway'] text-[#022f3a]">Pilih Bahasa</h3>
            </div>
            <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg bg-[#f1f5ef] text-[#5e7779] flex items-center justify-center hover:bg-[#e4ede1] cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-2.5">
            {/* Opsi Bahasa Indonesia */}
            <button
              type="button"
              onClick={() => {
                onChangeLanguage("ID");
                onClose();
              }}
              className={`w-full p-3.5 rounded-xl border flex items-center justify-between text-left transition-all cursor-pointer ${
                currentLanguage === "ID"
                  ? "border-[#009339] bg-[#eef8eb] text-[#022f3a] ring-2 ring-[#7ed957]/30"
                  : "border-[#dce8de] bg-white text-[#526a6d] hover:bg-[#f6faf4]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-lg">🇮🇩</span>
                <span className="text-xs font-bold">Bahasa Indonesia (ID)</span>
              </div>
              {currentLanguage === "ID" && <Check className="w-4 h-4 text-[#009339] stroke-[3]" />}
            </button>

            {/* Opsi English */}
            <button
              type="button"
              onClick={() => {
                onChangeLanguage("EN");
                onClose();
              }}
              className={`w-full p-3.5 rounded-xl border flex items-center justify-between text-left transition-all cursor-pointer ${
                currentLanguage === "EN"
                  ? "border-[#009339] bg-[#eef8eb] text-[#022f3a] ring-2 ring-[#7ed957]/30"
                  : "border-[#dce8de] bg-white text-[#526a6d] hover:bg-[#f6faf4]"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <span className="text-lg">🇬🇧</span>
                <span className="text-xs font-bold">English (EN)</span>
              </div>
              {currentLanguage === "EN" && <Check className="w-4 h-4 text-[#009339] stroke-[3]" />}
            </button>
          </div>
        </div>
      )}

      {/* 6. MODAL FORM KELUHAN RATING (WF 6, Section 4: Rating 1-2 Bintang) */}
      {activeModal === "rating-complaint" && (
        <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-[#dce8de] p-6 space-y-4 animate-scaleUp">
          <div className="flex items-center justify-between pb-2 border-b border-[#edf2ed]">
            <div>
              <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase">FEEDBACK &amp; KELUHAN</span>
              <h3 className="text-base font-extrabold font-['Raleway'] text-[#022f3a]">Sampaikan Masukan Anda</h3>
            </div>
            <button type="button" onClick={onClose} className="w-8 h-8 rounded-lg bg-[#f1f5ef] text-[#5e7779] flex items-center justify-center hover:bg-[#e4ede1] cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          {complaintSubmitted ? (
            <div className="py-6 text-center space-y-2 animate-fadeIn">
              <div className="w-12 h-12 rounded-full bg-[#dff5d6] text-[#009339] grid place-items-center mx-auto">
                <Check className="w-6 h-6 stroke-[3]" />
              </div>
              <h4 className="text-sm font-bold text-[#022f3a]">Terima Kasih atas Masukan Anda</h4>
              <p className="text-xs text-[#71858a]">Laporan Anda telah diteruskan ke tim dukungan pelanggan U-LET.</p>
              <button type="button" onClick={onClose} className="mt-3 px-5 py-2 rounded-xl bg-[#7ed957] text-[#022f3a] text-xs font-bold">
                Tutup
              </button>
            </div>
          ) : (
            <div className="space-y-3.5 text-xs">
              <p className="text-[#647b80] leading-relaxed">
                Kami mohon maaf atas ketidaknyamanan yang dialami. Silakan pilih topik kendala dan sampaikan detail masukan Anda.
              </p>

              <div className="space-y-1">
                <label className="font-bold text-[#022f3a]">Topik Kendala</label>
                <select
                  value={complaintCategory}
                  onChange={(e) => setComplaintCategory(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs font-medium text-[#022f3a] focus:outline-none"
                >
                  <option>Koneksi &amp; Sinkronisasi Saldo</option>
                  <option>Verifikasi KTP / e-KYC</option>
                  <option>Keamanan &amp; Autentikasi PIN</option>
                  <option>Tampilan / Antarmuka Pengguna</option>
                  <option>Lainnya</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="font-bold text-[#022f3a]">Detail Keluhan / Masukan</label>
                <textarea
                  rows={3}
                  value={complaintNote}
                  onChange={(e) => setComplaintNote(e.target.value)}
                  placeholder="Tuliskan kendala yang Anda temui..."
                  className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs font-medium text-[#022f3a] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => {
                  onSubmitRatingComplaint({
                    kategori: complaintCategory,
                    catatan: complaintNote,
                  });
                  setComplaintSubmitted(true);
                }}
                className="w-full py-2.5 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-sm active:scale-98"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim Masukan</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* 7. MODAL KONFIRMASI KELUAR / LOGOUT (WF 6, BR-04) */}
      {activeModal === "logout" && (
        <div className="w-full max-w-sm bg-white rounded-2xl shadow-2xl border border-[#dce8de] p-6 text-center space-y-4 animate-scaleUp">
          <div className="w-12 h-12 rounded-2xl bg-[#fff0ee] text-[#bd4a44] grid place-items-center mx-auto">
            <LogOut className="w-6 h-6 stroke-[2.2]" />
          </div>

          <div>
            <h3 className="text-lg font-black font-['Raleway'] text-[#022f3a]">
              Keluar dari Akun?
            </h3>
            <p className="text-xs text-[#71858a] mt-1 leading-relaxed">
              Sesi aktif Anda di peramban ini akan diakhiri dan Anda akan dialihkan ke halaman utama.
            </p>
          </div>

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="w-1/2 py-2.5 px-3 rounded-xl border border-[#dce8de] text-xs font-bold text-[#556e71] hover:bg-[#f6faf4] transition-all cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onConfirmLogout}
              className="w-1/2 py-2.5 px-3 rounded-xl bg-[#bd4a44] text-white text-xs font-bold hover:bg-[#a93b39] transition-all shadow-sm cursor-pointer"
            >
              Ya, Keluar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfileModals;
