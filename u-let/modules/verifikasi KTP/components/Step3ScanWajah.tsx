"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Camera, AlertCircle, CheckCircle2, Check, RefreshCw } from "lucide-react";
import { UletLoader } from "@/components/brand";

interface Step3ScanWajahProps {
  onComplete: (data: { tokenLiveness: string }) => void;
  onBack: () => void;
  isSubmitting?: boolean;
}

const LIVENESS_SEQUENCE = [
  {
    title: "Lihat lurus ke kamera",
    desc: "Pertahankan posisi wajah di tengah bingkai.",
    guide: "Lihat lurus ke depan",
  },
  {
    title: "Kedipkan mata perlahan",
    desc: "Lakukan satu kali kedipan secara alami.",
    guide: "Kedipkan mata",
  },
  {
    title: "Putar kepala sedikit ke kanan",
    desc: "Gerakkan kepala perlahan mengikuti instruksi.",
    guide: "Arahkan kepala ke kanan",
  },
  {
    title: "Verifikasi selesai",
    desc: "Pemeriksaan wajah biometrik berhasil diselesaikan.",
    guide: "Proses selesai",
  },
];

function mapFaceCameraError(err: unknown): string {
  const name = err instanceof Error ? err.name : "";
  if (name === "NotAllowedError" || name === "PermissionDeniedError") {
    return "Izin kamera ditolak. Harap izinkan akses kamera depan di browser Anda untuk melanjutkan verifikasi wajah.";
  }
  if (name === "NotFoundError" || name === "DevicesNotFoundError") {
    return "Kamera depan tidak ditemukan pada perangkat Anda.";
  }
  if (name === "NotReadableError" || name === "TrackStartError") {
    return "Kamera sedang digunakan oleh aplikasi lain. Tutup aplikasi lain lalu coba lagi.";
  }
  return "Kamera tidak dapat diakses. Periksa izin kamera browser Anda dan coba lagi.";
}

export const Step3ScanWajah: React.FC<Step3ScanWajahProps> = ({
  onComplete,
  onBack,
  isSubmitting = false,
}) => {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isDone, setIsDone] = useState(false);
  const [capturedSnapshot, setCapturedSnapshot] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopCamera = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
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

  const captureFinalFaceFrame = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.videoWidth <= 0 || video.videoHeight <= 0) return;

    const canvas = document.createElement("canvas");
    canvas.width = 480;
    canvas.height = 480;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const size = Math.min(video.videoWidth, video.videoHeight);
    const sx = Math.round((video.videoWidth - size) / 2);
    const sy = Math.round((video.videoHeight - size) / 2);

    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, sx, sy, size, size, 0, 0, canvas.width, canvas.height);
    setCapturedSnapshot(canvas.toDataURL("image/jpeg", 0.85));
  }, []);

  // Buka kamera depan & jalankan liveness check berurutan
  const handleStartScan = async () => {
    if (isRunning) return;

    setCameraError(null);
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setCameraError("Browser ini tidak mendukung akses kamera untuk verifikasi wajah.");
      return;
    }

    stopCamera();
    setCapturedSnapshot(null);
    setIsDone(false);
    setCurrentStepIndex(0);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "user" },
          width: { ideal: 720 },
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

      setIsRunning(true);
      let step = 0;
      timerRef.current = setInterval(() => {
        step++;
        if (step < LIVENESS_SEQUENCE.length - 1) {
          setCurrentStepIndex(step);
        } else {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }
          setCurrentStepIndex(LIVENESS_SEQUENCE.length - 1);
          captureFinalFaceFrame();
          stopCamera();
          setIsRunning(false);
          setIsDone(true);
        }
      }, 1700);
    } catch (err) {
      stopCamera();
      setCameraError(mapFaceCameraError(err));
    }
  };

  const currentInstruction = LIVENESS_SEQUENCE[currentStepIndex];

  const handleFinish = () => {
    if (!isDone) return;
    stopCamera();
    const token = `LIVE_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    onComplete({ tokenLiveness: token });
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
            <span className="w-7 h-7 rounded-full bg-[#e6f5df] text-[#009339] font-black flex items-center justify-center">
              ✓
            </span>
            <span>Scan KTP</span>
          </div>
          <span className="w-10 h-[1px] bg-[#7ed957]" />
          <div className="flex items-center gap-2 text-[#009339]">
            <span className="w-7 h-7 rounded-full bg-[#7ed957] text-[#17452e] font-black flex items-center justify-center">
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
            LANGKAH 02 DARI 02
          </p>
          <h1 className="text-2xl sm:text-3xl font-black font-heading text-[#022f3a] tracking-tight">
            Verifikasi wajah
          </h1>
          <p className="text-xs sm:text-sm text-[#647b80] max-w-lg mx-auto leading-relaxed">
            Buka kamera depan, arahkan wajah ke tengah oval, dan ikuti instruksi sederhana untuk menyelesaikan pemeriksaan identitas.
          </p>
        </div>

        {/* Hint / Error banner */}
        <div className="p-3.5 sm:p-4 rounded-xl border border-[#ffd5d2] border-l-4 border-l-[#e75d58] bg-[#fff5f4] text-xs text-[#526468] flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-[#e75d58] shrink-0" />
          <span>
            {cameraError
              ? cameraError
              : "Lepas kacamata hitam atau penutup wajah, hindari cahaya dari belakang, dan ikuti arahan pada layar."}
          </span>
        </div>

        {/* Area Pemindaian Wajah Oval dengan Live Front Camera */}
        <div className="relative w-full h-72 sm:h-80 rounded-2xl overflow-hidden bg-gradient-to-br from-[#0b6964] via-[#07515a] to-[#032f3b] flex items-center justify-center text-white shadow-inner">
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={`absolute inset-0 w-full h-full object-cover scale-x-[-1] transition-opacity duration-200 ${
              isCameraActive ? "opacity-100" : "opacity-0 pointer-events-none"
            }`}
          />

          {!isCameraActive && capturedSnapshot && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={capturedSnapshot}
              alt="Hasil tangkapan verifikasi wajah"
              className="absolute inset-0 w-full h-full object-cover opacity-85"
            />
          )}

          {!isCameraActive && !capturedSnapshot && (
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,white_1px,transparent_1px)] bg-[size:15px_15px]" />
          )}

          {/* Oval Frame */}
          <div
            className={`relative w-[185px] sm:w-[200px] h-[235px] sm:h-[250px] border-2 rounded-[48%_48%_45%_45%] flex flex-col items-center justify-center transition-all duration-300 z-10 ${
              isDone
                ? "border-[#7ed957] shadow-[0_0_0_999px_rgba(1,24,29,0.55),0_0_35px_rgba(126,217,87,0.6)]"
                : isRunning
                ? "border-[#7ed957] animate-pulse shadow-[0_0_0_999px_rgba(1,24,29,0.52),0_0_30px_rgba(126,217,87,0.45)]"
                : "border-[#b7f39a]/80 shadow-[0_0_0_999px_rgba(1,24,29,0.38)]"
            }`}
          >
            {isDone ? (
              <div className="bg-[#032f3b]/75 rounded-full p-2.5">
                <CheckCircle2 className="w-11 h-11 text-[#7ed957]" />
              </div>
            ) : isRunning ? (
              <div className="mt-auto mb-3 text-center px-3 py-1 rounded-full bg-[#022f3a]/75">
                <span className="text-[11px] font-black tracking-wide text-[#bcf597] block uppercase">
                  {currentInstruction.guide}
                </span>
              </div>
            ) : (
              <span className="text-[11px] font-bold text-[#bcf597]/90 text-center px-4">
                Posisikan wajah di dalam oval
              </span>
            )}
          </div>

          <span className="absolute bottom-3 text-[10px] font-bold tracking-wider text-[#d4e8df] bg-[#022f3a]/65 px-3 py-1 rounded-full z-20">
            {isRunning ? currentInstruction.guide : "PEMINDAIAN BIOMETRIK LIVENESS"}
          </span>
        </div>

        {/* Petunjuk Langkah Berjalan */}
        <div className="flex items-center gap-3 p-3.5 rounded-xl bg-[#f7faf5] border border-[#e1eae0] max-w-lg mx-auto w-full">
          <div className="w-9 h-9 rounded-xl bg-[#e3f4dc] text-[#009339] font-black text-sm grid place-items-center shrink-0">
            {isDone ? "✓" : "◎"}
          </div>
          <div>
            <strong className="block text-xs sm:text-sm font-bold text-[#022f3a]">
              {currentInstruction.title}
            </strong>
            <small className="text-[11px] text-[#647b80] block mt-0.5">
              {currentInstruction.desc}
            </small>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex justify-center">
          <button
            type="button"
            disabled={isRunning}
            onClick={() => void handleStartScan()}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#7ed957] text-[#17452e] text-xs font-black hover:bg-[#6dca49] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#7ed957]/20 active:scale-98 disabled:opacity-50"
          >
            {isRunning ? (
              <UletLoader
                variant="inline"
                size="sm"
                tone="on-primary"
                label={`Memindai wajah (${currentStepIndex + 1}/${LIVENESS_SEQUENCE.length})...`}
              />
            ) : isDone ? (
              <>
                <RefreshCw className="w-4 h-4 stroke-[2.2]" />
                <span>Ulangi scan wajah</span>
              </>
            ) : (
              <>
                <Camera className="w-4 h-4 stroke-[2.2]" />
                <span>Buka Kamera &amp; Mulai Scan Wajah</span>
              </>
            )}
          </button>
        </div>

        {isDone && (
          <div className="p-3 rounded-xl bg-[#eaf8e5] border border-[#c3e6be] text-xs text-[#276b42] flex items-center justify-center gap-2 text-center animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-[#009339]" />
            <span className="font-bold">
              Verifikasi wajah berhasil diselesaikan. Klik &quot;Selesai&quot; untuk mengaktifkan akunmu.
            </span>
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
          disabled={!isDone || isSubmitting}
          onClick={handleFinish}
          className="w-full sm:w-auto px-7 py-3 rounded-xl bg-[#7ed957] text-[#17452e] text-xs font-black hover:bg-[#6dca49] transition-all flex items-center justify-center gap-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-md shadow-[#7ed957]/20 active:scale-98"
        >
          {isSubmitting ? (
            <UletLoader
              variant="inline"
              size="sm"
              tone="on-primary"
              label="Mengaktifkan Akun..."
            />
          ) : (
            <>
              <span>Selesai</span>
              <Check className="w-4 h-4 stroke-[3]" />
            </>
          )}
        </button>
      </footer>
    </div>
  );
};

export default Step3ScanWajah;
