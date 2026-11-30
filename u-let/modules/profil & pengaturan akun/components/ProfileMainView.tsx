"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { UserProfileData } from "../types";
import {
  Edit3,
  Phone,
  Mail,
  ShieldAlert,
  ShieldCheck,
  CheckCircle2,
  Lock,
  FileText,
  Shield,
  Settings,
  HelpCircle,
  Globe,
  ArrowRight,
  LogOut,
  Star,
} from "lucide-react";

interface ProfileMainViewProps {
  profile: UserProfileData;
  onNavigate: (view: "edit-profile" | "manage-account") => void;
  onOpenModal: (modal: "terms" | "privacy" | "settings" | "help" | "language" | "logout" | "rating-complaint") => void;
  onTriggerEmailVerification: () => void;
}

export const ProfileMainView: React.FC<ProfileMainViewProps> = ({
  profile,
  onNavigate,
  onOpenModal,
  onTriggerEmailVerification,
}) => {
  const router = useRouter();
  const [selectedRating, setSelectedRating] = useState<number>(0);
  const [ratingFeedback, setRatingFeedback] = useState<string | null>(null);

  const initials = profile.namaLengkap
    ? profile.namaLengkap
        .split(" ")
        .slice(0, 2)
        .map((n) => n[0])
        .join("")
        .toUpperCase()
    : "FN";

  const handleStarClick = (rating: number) => {
    setSelectedRating(rating);
    if (rating <= 2) {
      // Rating 1-2 bintang: Buka splash screen form keluhan / masukan (WF 6, Section 4)
      onOpenModal("rating-complaint");
      setRatingFeedback("Sampaikan kendala Anda agar tim U-LET dapat segera membantu.");
    } else {
      // Rating 3-5 bintang: Respons apresiasi
      setRatingFeedback(
        rating === 5
          ? "Luar biasa! Terima kasih banyak atas penilaian bintang 5 untuk U-LET."
          : "Terima kasih atas apresiasimu! Kami terus berupaya menyempurnakan layanan."
      );
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Page Heading (WF 6: Eyebrow / Kategori Halaman, Judul, Deskripsi Singkat) */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-[10px] tracking-[0.16em] uppercase font-extrabold text-[#009339] block mb-1">
            PROFILE &amp; SECURITY
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#022f3a] font-['Raleway'] leading-tight">
            Profil Saya
          </h1>
          <p className="text-xs text-[#71858a] mt-0.5">
            Kelola informasi pribadi dan preferensi akun U-LET.
          </p>
        </div>
      </div>

      {/* SECTION 1: Informasi Profil (WF 6: Full Width Card, Avatar, Nama, No HP, Email, Tombol Edit) */}
      <section
        aria-label="Informasi profil"
        className="w-full p-5 sm:p-7 rounded-2xl bg-white border border-[#dce8de] shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative overflow-hidden"
      >
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
          {/* Avatar Besar */}
          <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-tr from-[#67c18d] via-[#8ae160] to-[#c4eea9] text-[#073b43] font-black text-xl sm:text-2xl grid place-items-center shrink-0 shadow-md border-2 border-white overflow-hidden">
            {profile.urlFotoProfil ? (
              <img src={profile.urlFotoProfil} alt={profile.namaLengkap} className="w-full h-full object-cover" />
            ) : (
              initials
            )}
          </div>

          <div className="space-y-1.5">
            <span className="text-[10px] font-extrabold tracking-wider uppercase text-[#009339] bg-[#e7f5e0] px-2 py-0.5 rounded-md inline-block">
              User Profile
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold font-['Raleway'] text-[#022f3a]">
              {profile.namaLengkap}
            </h2>

            <div className="flex flex-wrap items-center gap-y-1 gap-x-4 text-xs text-[#62777a]">
              {/* Nomor HP Lengkap (Masked) */}
              <div className="flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#009339]" />
                <span className="font-mono">{profile.nomorHpMasked}</span>
              </div>
              {/* Alamat Email Lengkap (Masked) */}
              <div className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#009339]" />
                <span>{profile.emailMasked}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Tombol Edit Profil */}
        <button
          type="button"
          onClick={() => onNavigate("edit-profile")}
          className="self-stretch sm:self-auto px-5 py-2.5 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-bold transition-all shadow-sm flex items-center justify-center gap-2 cursor-pointer active:scale-95"
        >
          <Edit3 className="w-4 h-4 stroke-[2.2]" />
          <span>Edit Profil</span>
        </button>
      </section>

      {/* SECTION 2: Status Verifikasi (WF 6: Full Width, Status KTP & Email) */}
      <section aria-label="Status verifikasi" className="space-y-3">
        {/* Status Verifikasi KTP */}
        {profile.statusKyc === "VERIFIED" ? (
          <div className="w-full p-4 rounded-xl bg-[#f2faf0] border border-[#c6e8be] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#dff5d6] text-[#196b34] grid place-items-center shrink-0">
                <ShieldCheck className="w-5 h-5 stroke-[2.2]" />
              </span>
              <div>
                <strong className="block text-xs font-bold text-[#14532d]">
                  Akun terverifikasi KTP
                </strong>
                <small className="text-[11px] text-[#427453]">
                  Identitas resmi Anda telah terverifikasi dengan limit transaksi penuh Rp20.000.000.
                </small>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#dff5d6] text-[#196b34] text-[10px] font-black shrink-0">
              Terverifikasi
            </span>
          </div>
        ) : (
          <div className="w-full p-4 rounded-xl bg-[#fff9ea] border border-[#f5dc99] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#fae8b2] text-[#855e05] grid place-items-center shrink-0 mt-0.5 sm:mt-0">
                <ShieldAlert className="w-5 h-5 stroke-[2.2]" />
              </span>
              <div>
                <strong className="block text-xs font-bold text-[#715003]">
                  Akun belum terverifikasi KTP
                </strong>
                <small className="text-[11px] text-[#8d6913]">
                  Selesaikan verifikasi identitas untuk membuka akses limit saldo dan transaksi hingga Rp20.000.000.
                </small>
              </div>
            </div>
            <button
              type="button"
              onClick={() => router.push("/verifikasi-ktp")}
              className="self-end sm:self-auto px-4 py-2 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer active:scale-95 whitespace-nowrap"
            >
              Verifikasi KTP →
            </button>
          </div>
        )}

        {/* Status Verifikasi Email */}
        {profile.statusVerifikasiEmail ? (
          <div className="w-full p-4 rounded-xl bg-[#f2faf0] border border-[#c6e8be] flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#dff5d6] text-[#196b34] grid place-items-center shrink-0">
                <CheckCircle2 className="w-5 h-5 stroke-[2.2]" />
              </span>
              <div>
                <strong className="block text-xs font-bold text-[#14532d]">
                  Email terverifikasi
                </strong>
                <small className="text-[11px] text-[#427453]">
                  Alamat email aktif terkonfirmasi untuk pengiriman notifikasi dan laporan transaksi.
                </small>
              </div>
            </div>
            <span className="px-3 py-1 rounded-full bg-[#dff5d6] text-[#196b34] text-[10px] font-black shrink-0">
              Terverifikasi
            </span>
          </div>
        ) : (
          <div className="w-full p-4 rounded-xl bg-[#fff9ea] border border-[#f5dc99] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start sm:items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-[#fae8b2] text-[#855e05] grid place-items-center shrink-0 mt-0.5 sm:mt-0">
                <Mail className="w-5 h-5 stroke-[2.2]" />
              </span>
              <div>
                <strong className="block text-xs font-bold text-[#715003]">
                  Email belum diverifikasi
                </strong>
                <small className="text-[11px] text-[#8d6913]">
                  Verifikasi email untuk mengamankan akun dan menerima informasi transaksi keuangan.
                </small>
              </div>
            </div>
            <button
              type="button"
              onClick={onTriggerEmailVerification}
              className="self-end sm:self-auto px-4 py-2 rounded-xl bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] text-xs font-bold transition-all shadow-xs shrink-0 cursor-pointer active:scale-95 whitespace-nowrap"
            >
              Verifikasi email →
            </button>
          </div>
        )}
      </section>

      {/* SECTION 3: Menu Pengelolaan Profil (WF 6: Two Columns: Kelola Akun & Pengaturan) */}
      <section aria-label="Menu pengelolaan profil" className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Kolom Kiri: Kelola Akun */}
        <div className="p-5 rounded-2xl bg-white border border-[#dce8de] shadow-xs space-y-2">
          <h3 className="text-sm font-extrabold font-['Raleway'] text-[#022f3a] mb-3 px-1">
            Kelola Akun
          </h3>

          {/* Menu Kelola Akun */}
          <button
            type="button"
            onClick={() => onNavigate("manage-account")}
            className="w-full p-3 rounded-xl flex items-center justify-between text-left hover:bg-[#f6faf4] transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-[#e5f4dd] text-[#287446] grid place-items-center">
                <Lock className="w-4 h-4" />
              </span>
              <div>
                <b className="block text-xs font-bold text-[#022f3a]">Kelola Akun</b>
                <small className="text-[10px] text-[#71858a]">Nomor HP dan keamanan akun</small>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#9bb09f] group-hover:text-[#009339] group-hover:translate-x-0.5 transition-all" />
          </button>

          {/* Menu Syarat & Ketentuan */}
          <button
            type="button"
            onClick={() => onOpenModal("terms")}
            className="w-full p-3 rounded-xl flex items-center justify-between text-left hover:bg-[#f6faf4] transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-[#e1eff0] text-[#286674] grid place-items-center">
                <FileText className="w-4 h-4" />
              </span>
              <div>
                <b className="block text-xs font-bold text-[#022f3a]">Syarat &amp; Ketentuan</b>
                <small className="text-[10px] text-[#71858a]">Ketentuan penggunaan layanan U-LET</small>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#9bb09f] group-hover:text-[#009339] group-hover:translate-x-0.5 transition-all" />
          </button>

          {/* Menu Kebijakan Privasi */}
          <button
            type="button"
            onClick={() => onOpenModal("privacy")}
            className="w-full p-3 rounded-xl flex items-center justify-between text-left hover:bg-[#f6faf4] transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-[#e1eff0] text-[#286674] grid place-items-center">
                <Shield className="w-4 h-4" />
              </span>
              <div>
                <b className="block text-xs font-bold text-[#022f3a]">Kebijakan Privasi</b>
                <small className="text-[10px] text-[#71858a]">Informasi pengelolaan data pribadi</small>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#9bb09f] group-hover:text-[#009339] group-hover:translate-x-0.5 transition-all" />
          </button>
        </div>

        {/* Kolom Kanan: Pengaturan */}
        <div className="p-5 rounded-2xl bg-white border border-[#dce8de] shadow-xs space-y-2">
          <h3 className="text-sm font-extrabold font-['Raleway'] text-[#022f3a] mb-3 px-1">
            Pengaturan
          </h3>

          {/* Menu Pengaturan */}
          <button
            type="button"
            onClick={() => onOpenModal("settings")}
            className="w-full p-3 rounded-xl flex items-center justify-between text-left hover:bg-[#f6faf4] transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-[#e5f4dd] text-[#287446] grid place-items-center">
                <Settings className="w-4 h-4" />
              </span>
              <div>
                <b className="block text-xs font-bold text-[#022f3a]">Pengaturan</b>
                <small className="text-[10px] text-[#71858a]">Preferensi dan notifikasi aplikasi</small>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#9bb09f] group-hover:text-[#009339] group-hover:translate-x-0.5 transition-all" />
          </button>

          {/* Menu Pusat Bantuan */}
          <button
            type="button"
            onClick={() => onOpenModal("help")}
            className="w-full p-3 rounded-xl flex items-center justify-between text-left hover:bg-[#f6faf4] transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-[#e1eff0] text-[#286674] grid place-items-center">
                <HelpCircle className="w-4 h-4" />
              </span>
              <div>
                <b className="block text-xs font-bold text-[#022f3a]">Pusat Bantuan</b>
                <small className="text-[10px] text-[#71858a]">Bantuan dan pertanyaan umum FAQ</small>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#9bb09f] group-hover:text-[#009339] group-hover:translate-x-0.5 transition-all" />
          </button>

          {/* Menu Bahasa */}
          <button
            type="button"
            onClick={() => onOpenModal("language")}
            className="w-full p-3 rounded-xl flex items-center justify-between text-left hover:bg-[#f6faf4] transition-colors group cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="w-8 h-8 rounded-lg bg-[#e5f4dd] text-[#287446] grid place-items-center">
                <Globe className="w-4 h-4" />
              </span>
              <div>
                <b className="block text-xs font-bold text-[#022f3a]">Bahasa</b>
                <small className="text-[10px] text-[#71858a]">
                  {profile.preferensiBahasa === "ID" ? "Bahasa Indonesia" : "English (EN)"}
                </small>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-[#9bb09f] group-hover:text-[#009339] group-hover:translate-x-0.5 transition-all" />
          </button>
        </div>
      </section>

      {/* SECTION 4: Rating U-LET (WF 6: Full Width Card, 5 Bintang, Respons Kondisional) */}
      <section
        aria-label="Beri rating"
        className="w-full p-5 sm:p-6 rounded-2xl bg-white border border-[#dce8de] shadow-xs text-center space-y-3"
      >
        <h3 className="text-sm sm:text-base font-extrabold font-['Raleway'] text-[#022f3a]">
          Beri rating
        </h3>
        <p className="text-xs text-[#71858a]">
          Seberapa puas Anda dengan kemudahan agregasi dompet digital di U-LET?
        </p>

        {/* Lima Bintang Interaktif */}
        <div className="flex items-center justify-center gap-2 pt-1">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              aria-label={`${star} bintang`}
              onClick={() => handleStarClick(star)}
              className="p-1 text-2xl sm:text-3xl transition-transform hover:scale-125 cursor-pointer"
            >
              <Star
                className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors ${
                  star <= selectedRating
                    ? "fill-[#f5c85b] text-[#e0b041]"
                    : "text-[#dce8de] hover:text-[#f5c85b]"
                }`}
              />
            </button>
          ))}
        </div>

        {ratingFeedback && (
          <p className="text-xs text-[#196b34] font-medium animate-fadeIn pt-1">
            {ratingFeedback}
          </p>
        )}
      </section>

      {/* SECTION 5: Versi Aplikasi (WF 6: Teks tanpa card/latar di atas tombol Keluar) */}
      <div className="text-center py-1">
        <span className="block text-[10px] text-[#849a9b] uppercase tracking-wider font-bold">
          U-LET Versi:
        </span>
        <span className="text-xs font-mono font-bold text-[#567075]">
          {profile.versiAplikasi}
        </span>
      </div>

      {/* SECTION 6: Keluar / Logout (WF 6: Full Width Card, Treatment Merah, Konfirmasi Dialog) */}
      <button
        type="button"
        onClick={() => onOpenModal("logout")}
        className="w-full p-4 rounded-2xl border border-[#ffd5d2] bg-[#fff5f4] hover:bg-[#ffeceb] text-[#bd4a44] transition-all flex items-center justify-center gap-2.5 font-bold text-xs sm:text-sm cursor-pointer shadow-xs active:scale-98"
      >
        <LogOut className="w-4 h-4" />
        <span>Keluar dari Akun</span>
      </button>
    </div>
  );
};

export default ProfileMainView;
