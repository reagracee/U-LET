"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Camera,
  Check,
  CheckCircle2,
  Edit3,
  Upload,
  X,
} from "lucide-react";
import { UletLoader } from "@/components/brand";
import { KycOcrData } from "../types";
import { kycOcrDataSchema } from "../schemas/kyc.schema";
import { extractKtpFromImage } from "../utils/ktp-ocr";

interface Step2ScanKtpProps {
  onNext: (data: { urlFotoKtp: string; ocrData: KycOcrData }) => void;
  onBack: () => void;
}

const EMPTY_OCR_DATA: KycOcrData = {
  nik: "",
  nama: "",
  tempatLahir: "",
  tanggalLahir: "",
  jenisKelamin: "",
  alamat: "",
  rtRw: "",
  kelDesa: "",
  kecamatan: "",
  agama: "",
  statusPerkawinan: "",
  pekerjaan: "",
  kewarganegaraan: "WNI",
  berlakuHingga: "SEUMUR HIDUP",
};

function mapCameraErrorMessage(err: unknown): string {
  const name = err instanceof Error ? err.name : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "Izin kamera ditolak. Izinkan akses kamera di pengaturan browser atau unggah foto KTP dari galeri.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "Perangkat kamera tidak ditemukan. Silakan unggah foto KTP dari galeri.";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "Kamera sedang dipakai oleh aplikasi lain. Tutup aplikasi tersebut lalu coba kembali.";
  }
  return "Kamera tidak dapat diakses di browser ini. Anda tetap dapat mengunggah foto KTP.";
}

export const Step2ScanKtp: React.FC<Step2ScanKtpProps> = ({ onNext, onBack }) => {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [photoCaptured, setPhotoCaptured] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [ocrProgress, setOcrProgress] = useState(0);
  const [ocrStatusLabel, setOcrStatusLabel] = useState("Memindai KTP...");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [showOcrModal, setShowOcrModal] = useState(false);

  const [ocrForm, setOcrForm] = useState<KycOcrData>(EMPTY_OCR_DATA);
  const [rawOcrText, setRawOcrText] = useState("");
  const [detectedCount, setDetectedCount] = useState(0);
  const [ocrErrors, setOcrErrors] = useState<Record<string, string>>({});
  const [isOcrConfirmed, setIsOcrConfirmed] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const startCamera = useCallback(async () => {
    setCameraError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraError(
        "Browser ini tidak mendukung akses kamera langsung. Silakan unggah foto KTP."
      );
      return;
    }

    stopCamera();
    setPhotoCaptured(false);
    setImagePreview(null);
    setIsOcrConfirmed(false);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      setIsCameraActive(true);

      const video = videoRef.current;
      if (video) {
        video.srcObject = stream;
        await video.play().catch(() => undefined);
      }
    } catch (err) {
      stopCamera();
      setCameraError(mapCameraErrorMessage(err));
    }
  }, [stopCamera]);

  const runOcrPipeline = useCallback(
    async (dataUrl: string, sourceLabel: string) => {
      setIsScanning(true);
      setOcrProgress(10);
      setOcrStatusLabel("Memulai pembacaan Tesseract OCR...");
      setImagePreview(dataUrl);
      setFileName(sourceLabel);
      setPhotoCaptured(true);
      setIsOcrConfirmed(false);
      setOcrErrors({});
      setCameraError(null);

      try {
        const result = await extractKtpFromImage(dataUrl, (pct, label) => {
          setOcrProgress(pct);
          setOcrStatusLabel(label);
        });
        setOcrForm(result.ocrData);
        setRawOcrText(result.rawText);
        setDetectedCount(result.detectedFields);
      } catch (err) {
        console.warn("Gagal menjalankan OCR KTP:", err);
        setCameraError(
          "Sebagian teks KTP sulit dibaca. Silakan periksa dan lengkapi data pada form konfirmasi."
        );
        setRawOcrText("");
        setDetectedCount(0);
      } finally {
        setIsScanning(false);
        setShowOcrModal(true);
      }
    },
    []
  );

  // Ambil frame langsung dari stream video kamera (di-crop ke area bingkai KTP)
  const handleCaptureFromCamera = async () => {
    if (isScanning) return;
    const video = videoRef.current;
    if (!video || !isCameraActive || video.videoWidth <= 0 || video.videoHeight <= 0) {
      await startCamera();
      return;
    }

    const vw = video.videoWidth;
    const vh = video.videoHeight;

    // Crop area tengah sesuai rasio kartu KTP (~1.62 : 1)
    const targetAspect = 1.62;
    let cropW = vw * 0.86;
    let cropH = cropW / targetAspect;
    if (cropH > vh * 0.86) {
      cropH = vh * 0.86;
      cropW = cropH * targetAspect;
    }
    const sx = Math.max(0, Math.round((vw - cropW) / 2));
    const sy = Math.max(0, Math.round((vh - cropH) / 2));

    const canvas = document.createElement("canvas");
    canvas.width = Math.round(cropW);
    canvas.height = Math.round(cropH);
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      setCameraError("Gagal mengambil gambar dari kamera. Silakan coba lagi.");
      return;
    }

    ctx.drawImage(video, sx, sy, cropW, cropH, 0, 0, canvas.width, canvas.height);
    const capturedDataUrl = canvas.toDataURL("image/jpeg", 0.92);

    stopCamera();
    await runOcrPipeline(capturedDataUrl, `kamera_ktp_${Date.now()}.jpg`);
  };

  // Unggah Berkas Foto KTP + jalankan Tesseract OCR nyata
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setCameraError("Pilih berkas gambar dengan format JPG, PNG, atau WEBP.");
      return;
    }

    stopCamera();
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result;
      if (typeof dataUrl === "string") {
        void runOcrPipeline(dataUrl, file.name);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  // Validasi & Simpan Konfirmasi Data OCR
  const handleConfirmOcr = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedForm: KycOcrData = {
      ...ocrForm,
      nik: ocrForm.nik.replace(/\D/g, "").slice(0, 16),
      nama: ocrForm.nama.trim().toUpperCase(),
      tempatLahir: (ocrForm.tempatLahir || "").trim().toUpperCase(),
      tanggalLahir: ocrForm.tanggalLahir.trim(),
      alamat: ocrForm.alamat.trim().toUpperCase(),
    };
    const result = kycOcrDataSchema.safeParse(cleanedForm);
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

    setOcrForm(result.data);
    setOcrErrors({});
    setIsOcrConfirmed(true);
    setShowOcrModal(false);
  };

  const handleProceedNext = () => {
    if (!photoCaptured || !isOcrConfirmed) return;
    stopCamera();
    onNext({
      urlFotoKtp: fileName || "ktp_camera_capture.jpg",
      ocrData: ocrForm,
    });
  };

  const handleBackClick = () => {
    stopCamera();
    onBack();
  };

  return (
    <div className="w-full max-w-[1100px] min-h-[calc(100vh-50px)] mx-auto p-6 sm:p-10 lg:p-12 flex flex-col justify-between relative bg-white border border-[#e2ece1] rounded-[26px] shadow-2xl overflow-hidden animate-fadeIn">
      <div className="absolute -right-48 top-20 w-[460px] h-[460px] rounded-full bg-[#7ed957]/10 blur-3xl pointer-events-none" />

      {/* HEADER */}
      <header className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 pb-4 border-b border-[#edf4ec]">
        <button
          type="button"
          onClick={handleBackClick}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-[#dce8de] bg-white text-xs font-bold text-[#41636a] hover:bg-[#f7fcf3] hover:border-[#a8d59a] transition-all flex items-center gap-2 cursor-pointer"
        >
          <span>←</span>
          <span>Kembali</span>
        </button>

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

        <div className="hidden sm:block w-20" />
      </header>

      {/* MAIN CONTENT */}
      <main className="relative z-10 max-w-2xl w-full mx-auto flex-1 flex flex-col justify-center space-y-5 my-4">
        <div className="text-center space-y-1">
          <p className="text-[11px] font-black tracking-widest text-[#009339] uppercase">
            LANGKAH 01 DARI 02
          </p>
          <h1 className="text-2xl sm:text-3xl font-black font-heading text-[#022f3a] tracking-tight">
            Verifikasi KTP
          </h1>
          <p className="text-xs sm:text-sm text-[#647b80] max-w-lg mx-auto leading-relaxed">
            Buka kamera dan posisikan e-KTP di dalam bingkai, atau unggah foto KTP agar sistem membaca data otomatis dengan Tesseract OCR.
          </p>
        </div>

        {/* Hint banner */}
        <div className="p-3.5 sm:p-4 rounded-xl border border-[#ffd5d2] border-l-4 border-l-[#e75d58] bg-[#fff5f4] text-xs text-[#526468] flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-[#e75d58] shrink-0" />
          <span>
            {cameraError
              ? cameraError
              : "Gunakan KTP asli yang masih berlaku. Hindari pantulan cahaya, bayangan, atau foto yang buram agar OCR akurat."}
          </span>
        </div>

        {/* Area Scanner KTP Horizontal (Live Camera + Preview + Guide Frame) */}
        <div className="relative w-full h-[305px] rounded-2xl overflow-hidden bg-gradient-to-br from-[#0b6964] via-[#07515a] to-[#032f3b] flex items-center justify-center text-white shadow-inner">
          {/* Stream Video Kamera Nyata */}
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-200 ${
              isCameraActive ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          />

          {/* Subtle noise pattern overlay saat kamera belum aktif */}
          {!isCameraActive && (
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,white_1px,transparent_1px)] bg-[size:16px_16px]" />
          )}

          {/* Frame KTP Horizontal */}
          <div className="relative w-[min(420px,82%)] aspect-[1.62] border-2 border-[#baffac]/95 rounded-2xl flex flex-col items-center justify-center p-4 shadow-[0_0_0_999px_rgba(0,0,0,0.28),0_0_28px_rgba(126,217,87,0.18)] z-10 overflow-hidden">
            <span className="absolute top-1.5 left-1.5 w-5 h-5 border-t-3 border-l-3 border-[#7ed957] rounded-tl-md" />
            <span className="absolute bottom-1.5 right-1.5 w-5 h-5 border-b-3 border-r-3 border-[#7ed957] rounded-br-md" />

            {/* Continuous laser sweep line saat scanning atau kamera aktif */}
            <span
              className={`absolute left-2.5 right-2.5 h-[2px] bg-[#7ed957] shadow-[0_0_15px_#7ed957] z-20 pointer-events-none ${
                isScanning || isCameraActive ? "animate-sweep opacity-90" : "top-1/2 opacity-30"
              }`}
              aria-hidden="true"
            />

            {isScanning ? (
              <div className="text-center space-y-2.5 z-20 bg-[#032f3b]/85 backdrop-blur-xs px-6 py-4 rounded-xl border border-white/15">
                <div className="flex justify-center">
                  <UletLoader size="sm" tone="on-dark" showTrack={false} />
                </div>
                <strong className="block text-xs sm:text-sm text-white">
                  {ocrStatusLabel}
                </strong>
                <div className="w-44 h-1.5 bg-white/20 rounded-full overflow-hidden mx-auto">
                  <div
                    className="h-full bg-[#7ed957] transition-all duration-200"
                    style={{ width: `${ocrProgress}%` }}
                  />
                </div>
              </div>
            ) : isCameraActive ? (
              <div className="mt-auto px-3 py-1 rounded-full bg-[#022f3a]/70 text-[10px] font-bold tracking-wide text-[#dcf7d2] z-10">
                Posisikan e-KTP sejajar bingkai lalu klik Ambil Foto
              </div>
            ) : imagePreview ? (
              <div className="text-center z-10 w-full h-full flex flex-col items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={imagePreview}
                  alt="Pratinjau KTP"
                  className="max-h-36 w-auto object-contain rounded-lg shadow-md mx-auto mb-1.5"
                />
                <small className="text-[10px] text-[#bad9d0] truncate block max-w-[240px]">
                  {fileName}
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
                  Kamera siap digunakan
                </strong>
                <small className="text-[10px] text-[#bad9d0]">
                  Klik &quot;Buka Kamera KTP&quot; atau unggah foto KTP
                </small>
              </div>
            )}
          </div>
        </div>

        {/* Tombol Aksi Kamera Nyata & Unggah */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 flex-wrap">
          {!isCameraActive ? (
            <button
              type="button"
              disabled={isScanning}
              onClick={() => void startCamera()}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#7ed957] text-[#17452e] text-xs font-extrabold hover:bg-[#6dca49] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#7ed957]/20 active:scale-98 disabled:opacity-50"
            >
              <Camera className="w-4 h-4 stroke-[2.2]" />
              <span>{photoCaptured ? "Buka kamera & foto ulang" : "Buka Kamera KTP"}</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={isScanning}
                onClick={() => void handleCaptureFromCamera()}
                className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#7ed957] text-[#17452e] text-xs font-extrabold hover:bg-[#6dca49] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#7ed957]/20 active:scale-98 disabled:opacity-50"
              >
                <Camera className="w-4 h-4 stroke-[2.2]" />
                <span>Ambil Foto &amp; Scan OCR</span>
              </button>
              <button
                type="button"
                disabled={isScanning}
                onClick={stopCamera}
                className="w-full sm:w-auto px-4 py-3 rounded-xl border border-[#cbded0] bg-white text-[#526468] text-xs font-bold hover:bg-[#f7fcf3] transition-all cursor-pointer"
              >
                Matikan Kamera
              </button>
            </>
          )}

          <button
            type="button"
            disabled={isScanning}
            onClick={() => fileInputRef.current?.click()}
            className="w-full sm:w-auto px-5 py-3 rounded-xl border border-[#cbded0] bg-white text-[#3c6267] text-xs font-extrabold hover:bg-[#f7fcf3] hover:border-[#9bcf8a] transition-all flex items-center justify-center gap-2 cursor-pointer active:scale-98 disabled:opacity-50"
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
        {photoCaptured && !isScanning && (
          <div className="p-3.5 rounded-xl bg-[#eaf8e5] border border-[#c3e6be] text-xs text-[#276b42] flex flex-col sm:flex-row items-center justify-between gap-3 animate-fadeIn">
            <div className="flex items-center gap-2.5">
              <CheckCircle2 className="w-5 h-5 text-[#009339] shrink-0" />
              <div>
                <strong>
                  Foto KTP diproses OCR ({detectedCount}/5 kolom utama terbaca).
                </strong>
                <p className="text-[11px] text-[#3e7d56] mt-0.5">
                  {isOcrConfirmed
                    ? "Data KTP sudah dikonfirmasi dan sesuai."
                    : "Periksa & konfirmasi hasil pembacaan OCR sebelum melanjutkan."}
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

      {/* FOOTER */}
      <footer className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 pt-4 mt-6 border-t border-[#edf4ec] text-xs text-[#8a9a9b]">
        <div>
          <strong className="text-[#54756c]">U-LET</strong> · Universal Wallet
          <span className="hidden sm:inline"> — Data identitas dilindungi dan digunakan sesuai kebutuhan verifikasi.</span>
        </div>

        <button
          type="button"
          disabled={!photoCaptured || !isOcrConfirmed || isScanning}
          onClick={handleProceedNext}
          className="w-full sm:w-auto px-6 py-3 rounded-xl bg-[#7ed957] text-[#17452e] text-xs font-black hover:bg-[#6dca49] transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-md shadow-[#7ed957]/20 active:scale-98"
        >
          <span>Selanjutnya</span>
          <ArrowRight className="w-4 h-4 stroke-[2.5]" />
        </button>
      </footer>

      {/* MODAL KONFIRMASI HASIL TESSERACT OCR */}
      {showOcrModal && (
        <div className="fixed inset-0 z-50 bg-[#011d23]/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fadeIn">
          <div className="w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-[#dce8de] overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-4 sm:p-5 border-b border-[#edf2ed] flex items-center justify-between bg-[#fbfdfa]">
              <div>
                <span className="text-[10px] font-black tracking-widest text-[#009339] uppercase">
                  HASIL PEMBACAAN TESSERACT OCR
                </span>
                <h3 className="text-base sm:text-lg font-black font-heading text-[#022f3a]">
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

            <form onSubmit={handleConfirmOcr} className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
              <p className="text-xs text-[#6e8386]">
                Sistem membaca teks KTP melalui Tesseract OCR. Silakan periksa atau koreksi kolom di bawah ini bila ada karakter yang belum terbaca sempurna.
              </p>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#355257]">
                  Nomor Induk Kependudukan (NIK) <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={16}
                  value={ocrForm.nik}
                  onChange={(e) =>
                    setOcrForm({ ...ocrForm, nik: e.target.value.replace(/\D/g, "") })
                  }
                  className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs font-mono font-bold text-[#022f3a] focus:border-[#7ed957] focus:outline-none"
                  placeholder="16 digit angka NIK"
                />
                {ocrErrors.nik && <small className="text-[10px] text-red-600 block">{ocrErrors.nik}</small>}
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#355257]">
                  Nama Lengkap Sesuai KTP <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={ocrForm.nama}
                  onChange={(e) => setOcrForm({ ...ocrForm, nama: e.target.value.toUpperCase() })}
                  className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs font-bold text-[#022f3a] focus:border-[#7ed957] focus:outline-none uppercase"
                  placeholder="Nama Lengkap"
                />
                {ocrErrors.nama && <small className="text-[10px] text-red-600 block">{ocrErrors.nama}</small>}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#355257]">Tempat Lahir</label>
                  <input
                    type="text"
                    value={ocrForm.tempatLahir || ""}
                    onChange={(e) =>
                      setOcrForm({ ...ocrForm, tempatLahir: e.target.value.toUpperCase() })
                    }
                    className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs text-[#022f3a] focus:border-[#7ed957] focus:outline-none uppercase"
                    placeholder="Contoh: JAKARTA"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#355257]">
                    Tanggal Lahir <span className="text-red-500">*</span>
                  </label>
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

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#355257]">Jenis Kelamin</label>
                  <input
                    type="text"
                    value={ocrForm.jenisKelamin || ""}
                    onChange={(e) =>
                      setOcrForm({ ...ocrForm, jenisKelamin: e.target.value.toUpperCase() })
                    }
                    className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs text-[#022f3a] focus:border-[#7ed957] focus:outline-none uppercase"
                    placeholder="LAKI-LAKI / PEREMPUAN"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#355257]">RT / RW</label>
                  <input
                    type="text"
                    value={ocrForm.rtRw || ""}
                    onChange={(e) => setOcrForm({ ...ocrForm, rtRw: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs text-[#022f3a] focus:border-[#7ed957] focus:outline-none"
                    placeholder="000/000"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[11px] font-bold text-[#355257]">
                  Alamat <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={2}
                  value={ocrForm.alamat}
                  onChange={(e) => setOcrForm({ ...ocrForm, alamat: e.target.value.toUpperCase() })}
                  className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs text-[#022f3a] focus:border-[#7ed957] focus:outline-none uppercase"
                  placeholder="Alamat sesuai KTP"
                />
                {ocrErrors.alamat && (
                  <small className="text-[10px] text-red-600 block">{ocrErrors.alamat}</small>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#355257]">Kel / Desa</label>
                  <input
                    type="text"
                    value={ocrForm.kelDesa || ""}
                    onChange={(e) =>
                      setOcrForm({ ...ocrForm, kelDesa: e.target.value.toUpperCase() })
                    }
                    className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs text-[#022f3a] focus:border-[#7ed957] focus:outline-none uppercase"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[11px] font-bold text-[#355257]">Kecamatan</label>
                  <input
                    type="text"
                    value={ocrForm.kecamatan || ""}
                    onChange={(e) =>
                      setOcrForm({ ...ocrForm, kecamatan: e.target.value.toUpperCase() })
                    }
                    className="w-full p-2.5 rounded-xl border border-[#dce8de] bg-[#fbfdf9] text-xs text-[#022f3a] focus:border-[#7ed957] focus:outline-none uppercase"
                  />
                </div>
              </div>

              {rawOcrText && (
                <details className="rounded-xl border border-[#e3ece4] bg-[#f8fbf8] p-2.5 text-[11px] text-[#556f73]">
                  <summary className="cursor-pointer font-bold select-none">
                    Lihat teks mentah hasil OCR
                  </summary>
                  <pre className="mt-2 whitespace-pre-wrap font-mono text-[10px] text-[#324d51] max-h-28 overflow-y-auto">
                    {rawOcrText}
                  </pre>
                </details>
              )}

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
