"use client";

import React, { useState, useRef } from "react";
import { Camera, Upload, AlertCircle, CheckCircle2, ArrowRight, Edit3, X, Check } from "lucide-react";
import { KycOcrData } from "../types";
import { kycOcrDataSchema } from "../schemas/kyc.schema";

interface Step2ScanKtpProps {
  onNext: (data: { urlFotoKtp: string; ocrData: KycOcrData }) => void;
  onBack: () => void;
}

const DEFAULT_OCR_DATA: KycOcrData = {
  nik: "3171012304950001",
  nama: "FAZA AGHNIYA NAFISAH",
  tempatLahir: "JAKARTA",
  tanggalLahir: "23-04-1995",
  jenisKelamin: "PEREMPUAN",
  alamat: "JL. CEMPAKA PUTIH TENGAH NO. 45",
  rtRw: "005/007",
  kelDesa: "CEMPAKA PUTIH TIMUR",
  kecamatan: "CEMPAKA PUTIH",
  agama: "ISLAM",
  statusPerkawinan: "BELUM KAWIN",
  pekerjaan: "KARYAWAN SWASTA",
  kewarganegaraan: "WNI",
  berlakuHingga: "SEUMUR HIDUP",
};

export const Step2ScanKtp: React.FC<Step2ScanKtpProps> = ({ onNext, onBack }) => {
  const [photoCaptured, setPhotoCaptured] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [showOcrModal, setShowOcrModal] = useState(false);

  // Form OCR yang dapat diedit oleh pengguna
  const [ocrForm, setOcrForm] = useState<KycOcrData>(DEFAULT_OCR_DATA);
  const [ocrErrors, setOcrErrors] = useState<Record<string, string>>({});
  const [isOcrConfirmed, setIsOcrConfirmed] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Simulasi Ambil Foto KTP
  const handleSimulateCapture = () => {
    if (isScanning) return;
    setIsScanning(true);
    setPhotoCaptured(false);

    setTimeout(() => {
      setIsScanning(false);
      setPhotoCaptured(true);
      setImagePreview(null);
      setFileName("simulasi_ktp_elektronik.png");
      setShowOcrModal(true); // Tampilkan pratinjau data OCR
    }, 1400);
  };

  // Unggah Berkas Foto KTP
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Pilih berkas gambar dengan format JPG, PNG, atau WEBP.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      setImagePreview(event.target?.result as string);
      setPhotoCaptured(true);
      setFileName(file.name);
      setShowOcrModal(true);
    };
    reader.readAsDataURL(file);
  };

  // Validasi & Simpan Konfirmasi Data OCR
  const handleConfirmOcr = (e: React.FormEvent) => {
    e.preventDefault();
    const result = kycOcrDataSchema.safeParse(ocrForm);
    if (!result.success) {
      const errMap: Record<string, string> = {};
      result.error.issues.forEach((err) => {
        if (err.path[0]) {
          errMap[err.path[0] as string] = err.message;
        }
      });
      setOcrErrors(errMap);
      return;
    }

    setOcrErrors({});
    setIsOcrConfirmed(true);
    setShowOcrModal(false);
  };

  // Submit ke langkah berikutnya
  const handleProceedNext = () => {
    if (!photoCaptured || !isOcrConfirmed) return;
    onNext({
      urlFotoKtp: fileName || "ktp_photo.png",
      ocrData: ocrForm,
    });
  };

  return (
    <div className="w-full max-w-[1100px] min-h-[calc(100vh-50px)] mx-auto p-6 sm:p-10 lg:p-12 flex flex-col justify-between relative bg-white border border-[#e2ece1] rounded-[26px] shadow-2xl overflow-hidden animate-fadeIn">
      {/* Background radial accent */}
      <div className="absolute -right-48 top-20 w-[460px] h-[460px] rounded-full bg-[#7ed957]/10 blur-3xl pointer-events-none" />

      {/* HEADER: Tombol Kembali & Stepper Dua Tahapan */}
      <header className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 pb-4 border-b border-[#edf4ec]">
        <button
          type="button"
          onClick={onBack}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-[#dce8de] bg-white text-xs font-bold text-[#41636a] hover:bg-[#f7fcf3] hover:border-[#a8d59a] transition-all flex items-center gap-2 cursor-pointer"
        >
          <span>←</span>
          <span>Kembali</span>
        </button>

        {/* Stepper Dua Tahapan */}
        <nav className="flex items-center gap-3 text-xs font-bold" aria-label="Tahapan verifikasi">
          <div className="flex items-center gap-2 text-[#009339]">
            <span className="w-7 h-7 rounded-full bg-[#7ed957] text-[#17452e] font-black flex items-center justify-center">
              1
            </span>
            <span>Scan KTP</span>
          </div>
          <span className="w-10 h-[1px] bg-[#dce8de]" />
          <div className="flex items-center gap-2 text-[#829397]">
            <span className="w-7 h-7 rounded-full bg-[#eef3ef] text-[#849397] font-black flex items-center justify-center">
              2
            </span>
            <span>Scan wajah</span>
          </div>
        </nav>

        {/* Placeholder spacer */}
        <div className="hidden sm:block w-20" />
      </header>

      {/* MAIN CONTENT: Terpusat */}
      <main className="relative z-10 max-w-2xl w-full mx-auto flex-1 flex flex-col justify-center space-y-5 my-4">
        <div className="text-center space-y-1">
          <p className="text-[11px] font-black tracking-widest text-[#009339] uppercase">
            LANGKAH 01 DARI 02
          </p>
          <h1 className="text-2xl sm:text-3xl font-black font-['Raleway'] text-[#022f3a] tracking-tight">
            Verifikasi KTP
          </h1>
          <p className="text-xs sm:text-sm text-[#647b80] max-w-lg mx-auto leading-relaxed">
            Posisikan KTP di dalam bingkai. Pastikan seluruh bagian kartu terlihat jelas dan pencahayaan cukup agar informasi mudah terbaca.
          </p>
        </div>

        {/* Notifikasi / Pengingat Persiapan */}
        <div className="p-3.5 sm:p-4 rounded-xl border border-[#ffd5d2] border-l-4 border-l-[#e75d58] bg-[#fff5f4] text-xs text-[#526468] flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-[#e75d58] shrink-0" />
          <span>
            Gunakan KTP asli yang masih berlaku. Hindari pantulan cahaya, bayangan, atau foto yang buram.
          </span>
        </div>

        {/* Area Scanner KTP Horizontal (MU 4) */}
        <div className="relative w-full h-[298px] rounded-2xl overflow-hidden bg-gradient-to-br from-[#0b6964] via-[#07515a] to-[#032f3b] flex items-center justify-center text-white shadow-inner">
          {/* Subtle noise pattern overlay */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,white_1px,transparent_1px)] bg-[size:16px_16px]" />

          {/* Frame KTP Horizontal */}
          <div className="relative w-[min(410px,78%)] aspect-[1.62] border-2 border-[#baffac]/95 rounded-2xl flex flex-col items-center justify-center p-4 shadow-[0_0_0_999px_rgba(0,0,0,0.14),0_0_28px_rgba(126,217,87,0.16)] z-10">
            {/* Corner brackets */}
            <span className="absolute -top-1 -left-1 w-6 h-6 border-t-3 border-l-3 border-[#7ed957] rounded-tl-lg" />
            <span className="absolute -bottom-1 -right-1 w-6 h-6 border-b-3 border-r-3 border-[#7ed957] rounded-br-lg" />

            {/* Continuous laser sweep line up and down (MU 4: sweep 2.8s ease-in-out infinite) */}
            <span
              className={`absolute left-2.5 right-2.5 h-[2px] bg-[#7ed957] shadow-[0_0_15px_#7ed957] z-20 pointer-events-none ${
                photoCaptured ? "top-1/2 opacity-35" : "animate-sweep opacity-85"
              }`}
              aria-hidden="true"
            />

            {imagePreview ? (
              <div className="text-center z-10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Pratinjau KTP"
                  className="max-h-28 object-contain rounded-lg shadow-md mx-auto mb-2"
                />
                <strong className="block text-xs text-[#d8eee2]">Foto KTP Siap</strong>
                <small className="text-[10px] text-[#bad9d0] truncate block max-w-[200px]">
                  {fileName}
                </small>
              </div>
            ) : photoCaptured ? (
              <div className="text-center space-y-1.5 z-10">
                <CheckCircle2 className="w-10 h-10 text-[#7ed957] mx-auto" />
                <strong className="block text-xs sm:text-sm text-[#d8eee2]">
                  KTP Berhasil Dipindai
                </strong>
                <small className="text-[10px] text-[#bad9d0]">
                  Pratinjau simulasi · Dokumen terbaca otomatis
                </small>
              </div>
            ) : (
              <div className="text-center space-y-1.5 z-10">
                <svg
                  viewBox="0 0 48 48"
                  className="w-10 h-10 stroke-[#b7f39a] fill-none stroke-[1.6] mx-auto mb-1 opacity-90"
                  aria-hidden="true"
                >
                  <rect x="4" y="10" width="40" height="28" rx="4" />
                  <circle cx="16" cy="22" r="5" />
                  <path d="M8 33c2-5 14-5 16 0M27 19h11M27 25h11M27 31h7" />
                </svg>
                <strong className="block text-xs sm:text-sm text-[#d8eee2]">
                  {isScanning ? "Memindai dokumen KTP..." : "Posisikan KTP di sini"}
                </strong>
                <small className="text-[10px] text-[#bad9d0]">
                  Pastikan keempat sudut kartu terlihat
                </small>
              </div>
            )}
          </div>
        </div>

        {/* Dua Tombol Aksi: Ambil Foto Simulasi & Unggah Foto KTP */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            disabled={isScanning}
            onClick={handleSimulateCapture}
            className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#7ed957] text-[#17452e] text-xs font-extrabold hover:bg-[#6dca49] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#7ed957]/20 active:scale-98"
          >
            <Camera className="w-4 h-4 stroke-[2.2]" />
            <span>
              {isScanning
                ? "Memindai..."
                : photoCaptured
                ? "Ambil ulang foto (simulasi)"
                : "Ambil foto KTP (simulasi)"}
            </span>
          </button>

          <button
            type="button"
            disabled={isScanning}
            onClick={() => fileInputRef.current?.click()}
            className="w-full sm:w-auto px-5 py-3 rounded-xl border border-[#cbded0] bg-white text-[#3c6267] text-xs font-extrabold hover:bg-[#f7fcf3] hover:border-[#9bcf8a] transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98"
          >
            <Upload className="w-4 h-4 stroke-[2.2]" />
            <span>Unggah foto KTP</span>
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="hidden"
            onChange={handleFileUpload}
          />
        </div>

        {/* Indikator Hasil & Konfirmasi OCR */}
        {photoCaptured && (
          <div className="p-3.5 rounded-xl bg-[#eaf8e5] border border-[#c3e6be] text-xs text-[#276b42] flex flex-col sm:flex-row items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#009339] shrink-0" />
              <div>
                <strong>Foto KTP berhasil diambil.</strong>
                <p className="text-[11px] text-[#3e7d56] mt-0.5">
                  {isOcrConfirmed
                    ? "Data OCR telah dikonfirmasi dan sesuai."
                    : "Silakan periksa dan konfirmasi data KTP hasil ekstraksi."}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowOcrModal(true)}
              className="px-3.5 py-1.5 rounded-lg bg-white border border-[#b2d9ad] text-[11px] font-bold text-[#1f663c] hover:bg-[#d8eed4] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>{isOcrConfirmed ? "Ubah Data KTP" : "Periksa & Edit Data OCR"}</span>
            </button>
          </div>
        )}
      </main>

      {/* FOOTER: Tombol Selanjutnya */}
      <footer className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 mt-6 border-t border-[#edf4ec] text-xs text-[#8a9a9b]">
        <div>
          <strong className="text-[#54756c]">U-LET</strong> · Universal Wallet
          <span className="hidden sm:inline"> — Data identitas dilindungi dan digunakan sesuai kebutuhan verifikasi.</span>
        </div>

        <button
          type="button"
          disabled={!photoCaptured || !isOcrConfirmed}
          onClick={handleProceedNext}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#7ed957] text-[#17452e] text-xs font-black hover:bg-[#6dca49] transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-md shadow-[#7ed957]/20 active:scale-98"
        >
          <span>Selanjutnya</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </footer>

      {/* POPUP MODAL PRATINJAU DATA OCR (User Flow Step L, M, N, O) */}
      {showOcrModal && (
        <div className="fixed inset-0 z-50 bg-[#011d23]/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#dce8de] overflow-hidden max-h-[90vh] flex flex-col">
            {/* Modal Header */}
            <div className="p-4 sm:p-5 border-b border-[#edf2ed] flex items-center justify-between bg-[#fbfdfa]">
              <div>
                <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase">
                  HASIL EKSTRAKSI OCR OTOMATIS
                </span>
                <h3 className="text-base sm:text-lg font-black font-['Raleway'] text-[#022f3a]">
                  Pratinjau &amp; Konfirmasi Data KTP
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowOcrModal(false)}
                className="w-8 h-8 rounded-lg bg-[#f1f5ef] text-[#5e7779] flex items-center justify-center hover:bg-[#e4ede1] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Form Content */}
            <form onSubmit={handleConfirmOcr} className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
              <p className="text-xs text-[#6e8386]">
                Sistem membaca informasi dari foto KTP. Silakan periksa atau ketik secara manual apabila terdapat teks yang belum akurat.
              </p>

              {/* NIK Field */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#355257]">Nomor Induk Kependudukan (NIK)</label>
                <input
                  type="text"
                  maxLength={16}
                  value={ocrForm.nik}
                  onChange={(e) => setOcrForm({ ...ocrForm, nik: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs font-mono font-bold text-[#022f3a] focus:border-[#7ed957] focus:outline-none"
                  placeholder="16 digit angka NIK"
                />
                {ocrErrors.nik && <small className="text-[10px] text-red-600 block">{ocrErrors.nik}</small>}
              </div>

              {/* Nama Lengkap */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#355257]">Nama Lengkap Sesuai KTP</label>
                <input
                  type="text"
                  value={ocrForm.nama}
                  onChange={(e) => setOcrForm({ ...ocrForm, nama: e.target.value.toUpperCase() })}
                  className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs font-bold text-[#022f3a] focus:border-[#7ed957] focus:outline-none uppercase"
                  placeholder="Nama Lengkap"
                />
                {ocrErrors.nama && <small className="text-[10px] text-red-600 block">{ocrErrors.nama}</small>}
              </div>

              {/* Tempat & Tanggal Lahir */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#355257]">Tempat Lahir</label>
                  <input
                    type="text"
                    value={ocrForm.tempatLahir || ""}
                    onChange={(e) => setOcrForm({ ...ocrForm, tempatLahir: e.target.value.toUpperCase() })}
                    className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs text-[#022f3a] focus:border-[#7ed957] focus:outline-none uppercase"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#355257]">Tanggal Lahir</label>
                  <input
                    type="text"
                    value={ocrForm.tanggalLahir}
                    onChange={(e) => setOcrForm({ ...ocrForm, tanggalLahir: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs text-[#022f3a] focus:border-[#7ed957] focus:outline-none"
                    placeholder="DD-MM-YYYY"
                  />
                  {ocrErrors.tanggalLahir && (
                    <small className="text-[10px] text-red-600 block">{ocrErrors.tanggalLahir}</small>
                  )}
                </div>
              </div>

              {/* Alamat Lengkap */}
              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#355257]">Alamat</label>
                <textarea
                  rows={2}
                  value={ocrForm.alamat}
                  onChange={(e) => setOcrForm({ ...ocrForm, alamat: e.target.value.toUpperCase() })}
                  className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs text-[#022f3a] focus:border-[#7ed957] focus:outline-none uppercase"
                />
                {ocrErrors.alamat && <small className="text-[10px] text-red-600 block">{ocrErrors.alamat}</small>}
              </div>

              {/* Modal Actions */}
              <div className="pt-3 border-t border-[#edf2ed] flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowOcrModal(false)}
                  className="px-4 py-2 rounded-xl border border-[#cbded0] text-xs font-bold text-[#556e71] hover:bg-[#f6faf4] transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#7ed957] text-[#17452e] text-xs font-black hover:bg-[#6dca49] transition-all flex items-center gap-1.5 cursor-pointer shadow-sm active:scale-98"
                >
                  <Check className="w-4 h-4 stroke-[2.5]" />
                  <span>Data Sudah Sesuai</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Step2ScanKtp;
