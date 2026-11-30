"use client";

import React, { useState } from "react";
import { BrandLogo } from "@/components/brand";
import { ShieldCheck, Sliders, ChevronDown, ChevronUp, ArrowRight, Check } from "lucide-react";

interface Step1PanduanProps {
  userName?: string;
  statusKyc?: boolean;
  onStartVerification: () => void;
  onDeferVerification: () => void;
  onBack: () => void;
  isDeferring?: boolean;
}

export const Step1Panduan: React.FC<Step1PanduanProps> = ({
  userName = "Faza Aghniya Nafisah",
  statusKyc = false,
  onStartVerification,
  onDeferVerification,
  onBack,
  isDeferring = false,
}) => {
  const [openTips1, setOpenTips1] = useState(false);
  const [openTips2, setOpenTips2] = useState(false);

  const [prepChecks, setPrepChecks] = useState<Record<string, boolean>>({
    prep1: false,
    prep2: false,
    prep3: false,
  });

  const toggleCheck = (key: string) => {
    setPrepChecks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const completedCount = Object.values(prepChecks).filter(Boolean).length;
  const progressPercent = Math.round((completedCount / 3) * 100);

  // Inisial avatar
  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="w-full max-w-[1100px] min-h-[calc(100vh-50px)] mx-auto grid grid-cols-1 lg:grid-cols-[0.92fr_1.08fr] bg-white border border-[#e2ece1] rounded-[26px] overflow-hidden shadow-2xl animate-fadeIn">
      {/* PANEL KIRI (Content / Non-Interactive Information) */}
      <aside className="bg-gradient-to-br from-[#063a42] via-[#07534b] to-[#087050] text-white p-7 sm:p-10 flex flex-col justify-between relative overflow-hidden">
        {/* Dekorasi Latar Belakang */}
        <div className="absolute -right-36 -bottom-36 w-[420px] h-[420px] rounded-full border border-white/10 pointer-events-none shadow-[0_0_0_32px_rgba(255,255,255,0.02)]" />
        <div className="absolute -left-20 top-1/3 w-[220px] h-[220px] rounded-full bg-[#7ed957]/15 blur-3xl pointer-events-none" />

        <div className="relative z-10 space-y-7">
          {/* Brand Logo Lockup */}
          <div className="w-40">
            <BrandLogo variant="on-dark" />
          </div>

          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold font-['Raleway'] tracking-tight mb-2">
              Kenapa perlu verifikasi?
            </h2>
            <p className="text-xs text-[#c1ddd2] leading-relaxed">
              Verifikasi KTP membuka seluruh manfaat platform U-LET secara aman dan terpercaya.
            </p>
          </div>

          {/* Manfaat: Perbandingan Limit Sebelum & Setelah */}
          <div className="p-4 sm:p-5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-sm space-y-3">
            <strong className="block text-xs font-bold text-[#bdf396] uppercase tracking-wider">
              Batas Saldo &amp; Transaksi
            </strong>
            <div className="grid grid-cols-2 gap-3 text-left">
              <div className="p-3 rounded-xl bg-black/20 border border-white/10">
                <small className="block text-[9px] font-bold text-[#a0c5bd] tracking-wider uppercase">
                  Sebelum Verifikasi
                </small>
                <strong className="block text-base sm:text-lg font-black font-['Raleway'] text-white mt-1">
                  Rp 2.000.000
                </strong>
                <span className="text-[10px] text-[#b8d6cd] leading-tight block mt-0.5">
                  Batas saldo &amp; transaksi
                </span>
              </div>
              <div className="p-3 rounded-xl bg-[#7ed957]/20 border border-[#7ed957]/40 shadow-inner">
                <small className="block text-[9px] font-bold text-[#c7f8a7] tracking-wider uppercase">
                  Setelah Verifikasi
                </small>
                <strong className="block text-base sm:text-lg font-black font-['Raleway'] text-[#bcf597] mt-1">
                  Rp 20.000.000
                </strong>
                <span className="text-[10px] text-[#d6f8be] leading-tight block mt-0.5">
                  Limit penuh &amp; bebas transfer
                </span>
              </div>
            </div>
          </div>

          {/* Manfaat: Keamanan Berlapis */}
          <div className="flex items-start gap-3.5">
            <div className="w-8 h-8 rounded-lg bg-[#7ed957]/20 flex items-center justify-center shrink-0 text-[#bdf396]">
              <ShieldCheck className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <strong className="block text-xs font-bold text-white">Keamanan berlapis</strong>
              <small className="text-[11px] text-[#c1ddd2] leading-relaxed block mt-0.5">
                Mendukung autentikasi biometrik dan otorisasi yang sesuai dengan regulasi keuangan.
              </small>
            </div>
          </div>

          {/* Manfaat: Kendali Data */}
          <div className="flex items-start gap-3.5">
            <div className="w-8 h-8 rounded-lg bg-[#7ed957]/20 flex items-center justify-center shrink-0 text-[#bdf396]">
              <Sliders className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <strong className="block text-xs font-bold text-white">Kendali data tetap di tanganmu</strong>
              <small className="text-[11px] text-[#c1ddd2] leading-relaxed block mt-0.5">
                Izin akses data dijelaskan secara transparan dan terenkripsi tingkat tinggi.
              </small>
            </div>
          </div>
        </div>

        {/* Note Privasi & Brand Trust */}
        <div className="relative z-10 pt-6 mt-6 border-t border-white/15 space-y-3">
          <p className="text-[10px] text-[#a5c9be] leading-relaxed">
            Data pribadimu dijaga dengan prinsip perlindungan dan pembatasan tujuan. U-LET menggunakan informasi hanya sesuai kebutuhan layanan dan persetujuan yang kamu berikan.
          </p>
          <div className="text-[10px] font-extrabold tracking-wider text-[#7eb8ab] uppercase">
            U-LET · Universal Wallet
          </div>
        </div>
      </aside>

      {/* PANEL KANAN (Content & Interactive Prep) */}
      <section className="p-7 sm:p-10 lg:p-12 flex flex-col justify-between relative bg-white">
        {/* Tombol Kembali */}
        <button
          type="button"
          onClick={onBack}
          className="self-start text-xs font-bold text-[#647b80] hover:text-[#022f3a] transition-colors flex items-center gap-1.5 mb-6 group cursor-pointer"
        >
          <span className="group-hover:-translate-x-0.5 transition-transform">←</span>
          <span>Kembali</span>
        </button>

        <div className="space-y-6">
          {/* Header */}
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-['Raleway'] text-[#022f3a] tracking-tight mb-2">
              Yuk, verifikasi identitasmu!
            </h1>
            <p className="text-xs sm:text-sm text-[#7c9091] leading-relaxed">
              Ikuti dua langkah sederhana untuk membantu memastikan identitas akunmu. Siapkan KTP asli dan pastikan kamu berada di tempat dengan pencahayaan yang cukup.
            </p>
          </div>

          {/* Status Profil Pengguna */}
          <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#f7faf5] border border-[#e2ede0]">
            <div className="flex items-center gap-3">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#8be163] to-[#1d9661] text-[#073b43] font-black text-xs grid place-items-center shadow-xs">
                {initials}
              </span>
              <div>
                <strong className="block text-xs font-bold text-[#022f3a]">{userName}</strong>
                <small className="text-[10px] text-[#788e90]">Akun Utama</small>
              </div>
            </div>
            <span
              className={`text-[10px] font-black px-2.5 py-1 rounded-full flex items-center gap-1.5 ${
                statusKyc
                  ? "bg-[#e1f6d8] text-[#1e783a]"
                  : "bg-[#fff3ce] text-[#946800]"
              }`}
            >
              <span className="w-1.5 h-1.5 rounded-full bg-current" />
              <span>{statusKyc ? "Terverifikasi" : "Belum terverifikasi"}</span>
            </span>
          </div>

          {/* Daftar Dua Tahapan Verifikasi */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold font-['Raleway'] text-[#022f3a]">
                  Langkah verifikasi
                </h3>
                <p className="text-[11px] text-[#71858a]">Kenali prosesnya sebelum mulai.</p>
              </div>
              <span className="text-[10px] font-bold text-[#62777a] px-2 py-0.5 rounded-md bg-[#edf5e8]">
                2 langkah
              </span>
            </div>

            {/* Tahap 1: Foto KTP */}
            <article className="p-4 rounded-xl border border-[#dce8de] bg-[#fbfdf9] hover:bg-[#f8fcf6] transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#e4f4de] text-[#26744a] font-bold text-xs grid place-items-center shrink-0">
                    01
                  </span>
                  <div>
                    <strong className="block text-xs font-bold text-[#022f3a]">Foto KTP</strong>
                    <p className="text-[11px] text-[#6d8285] leading-relaxed mt-0.5">
                      Ambil foto KTP asli dengan posisi tegak, tidak buram, dan seluruh sudut kartu terlihat.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenTips1(!openTips1)}
                  className="text-[11px] font-bold text-[#009339] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <span>{openTips1 ? "Tutup tips" : "Lihat tips"}</span>
                  {openTips1 ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
              {openTips1 && (
                <div className="mt-3 p-3 rounded-lg bg-[#eff8ed] text-[11px] text-[#2f664a] leading-relaxed animate-fadeIn">
                  💡 Letakkan KTP di permukaan datar yang kontras. Hindari pantulan cahaya langsung, pastikan tulisan terbaca jelas, dan jangan memotong bagian tepi kartu.
                </div>
              )}
            </article>

            {/* Tahap 2: Scan Wajah */}
            <article className="p-4 rounded-xl border border-[#dce8de] bg-[#fbfdf9] hover:bg-[#f8fcf6] transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="w-8 h-8 rounded-lg bg-[#e0eff0] text-[#286674] font-bold text-xs grid place-items-center shrink-0">
                    02
                  </span>
                  <div>
                    <strong className="block text-xs font-bold text-[#022f3a]">Scan wajah</strong>
                    <p className="text-[11px] text-[#6d8285] leading-relaxed mt-0.5">
                      Lakukan pemindaian biometrik wajah (liveness check) untuk mencocokkan identitas secara otomatis.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenTips2(!openTips2)}
                  className="text-[11px] font-bold text-[#009339] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <span>{openTips2 ? "Tutup tips" : "Lihat tips"}</span>
                  {openTips2 ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                </button>
              </div>
              {openTips2 && (
                <div className="mt-3 p-3 rounded-lg bg-[#eff8ed] text-[11px] text-[#2f664a] leading-relaxed animate-fadeIn">
                  💡 Hadap kamera langsung, posisikan wajah di dalam bingkai oval, lepas kacamata hitam atau masker, dan gunakan pencahayaan yang cukup.
                </div>
              )}
            </article>
          </div>

          {/* Checklist Persiapan Sebelum Mulai */}
          <div className="p-4 rounded-xl bg-[#f9fbf8] border border-[#e1ece1] space-y-3">
            <div className="flex items-center justify-between text-xs">
              <strong className="font-bold text-[#022f3a]">Persiapan sebelum mulai</strong>
              <span className="font-extrabold text-[#009339]">{completedCount} dari 3 siap</span>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-1.5 bg-[#e4ede3] rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#7ed957] to-[#009339] transition-all duration-300"
                style={{ width: `${progressPercent}%` }}
              />
            </div>

            <div className="space-y-2 text-xs text-[#526a6d]">
              <label
                onClick={() => toggleCheck("prep1")}
                className="flex items-center gap-2.5 cursor-pointer select-none hover:text-[#022f3a]"
              >
                <span
                  className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                    prepChecks.prep1
                      ? "bg-[#009339] border-[#009339] text-white"
                      : "border-[#b5cebc] bg-white"
                  }`}
                >
                  {prepChecks.prep1 && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <span>KTP asli fisik sudah ada di tangan</span>
              </label>

              <label
                onClick={() => toggleCheck("prep2")}
                className="flex items-center gap-2.5 cursor-pointer select-none hover:text-[#022f3a]"
              >
                <span
                  className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                    prepChecks.prep2
                      ? "bg-[#009339] border-[#009339] text-white"
                      : "border-[#b5cebc] bg-white"
                  }`}
                >
                  {prepChecks.prep2 && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <span>Tulisan NIK dan foto pada KTP terbaca jelas</span>
              </label>

              <label
                onClick={() => toggleCheck("prep3")}
                className="flex items-center gap-2.5 cursor-pointer select-none hover:text-[#022f3a]"
              >
                <span
                  className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                    prepChecks.prep3
                      ? "bg-[#009339] border-[#009339] text-white"
                      : "border-[#b5cebc] bg-white"
                  }`}
                >
                  {prepChecks.prep3 && <Check className="w-3 h-3 stroke-[3]" />}
                </span>
                <span>Kamera dan pencahayaan siap digunakan</span>
              </label>
            </div>
          </div>
        </div>

        {/* CTA Actions */}
        <div className="pt-6 space-y-2.5">
          <button
            type="button"
            disabled={completedCount < 3}
            onClick={onStartVerification}
            className={`w-full py-3.5 px-6 rounded-xl text-sm font-extrabold flex items-center justify-center gap-2 transition-all ${
              completedCount === 3
                ? "bg-[#7ed957] hover:bg-[#6ecb47] text-[#022f3a] shadow-md shadow-[#7ed957]/20 cursor-pointer active:scale-98"
                : "bg-[#e0ece0] text-[#8d9e94] cursor-not-allowed opacity-75"
            }`}
          >
            <span>Mulai verifikasi {completedCount < 3 ? `(${completedCount}/3)` : ""}</span>
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
          {completedCount < 3 && (
            <p className="text-[10px] text-amber-700 text-center font-medium">
              Centang semua poin persiapan (3/3) di atas sebelum memulai verifikasi.
            </p>
          )}

          {/* Opsi Deferred e-KYC (Verify Later) */}
          <button
            type="button"
            disabled={isDeferring}
            onClick={onDeferVerification}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold text-[#627a7d] hover:text-[#022f3a] hover:bg-[#f4f8f2] transition-colors cursor-pointer text-center"
          >
            {isDeferring ? "Menyimpan pengaturan..." : "Nanti saja (Verifikasi Nanti / Deferred e-KYC)"}
          </button>
        </div>
      </section>
    </div>
  );
};

export default Step1Panduan;
