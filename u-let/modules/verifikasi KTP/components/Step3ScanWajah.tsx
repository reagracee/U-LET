"use client";

import React, { useState } from "react";
import { Camera, AlertCircle, CheckCircle2, Check, RefreshCw } from "lucide-react";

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

export const Step3ScanWajah: React.FC<Step3ScanWajahProps> = ({
  onComplete,
  onBack,
  isSubmitting = false,
}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isDone, setIsDone] = useState(false);

  // Jalankan simulasi liveness check berurutan
  const handleStartScan = () => {
    if (isRunning) return;
    setIsRunning(true);
    setIsDone(false);
    setCurrentStepIndex(0);

    let step = 0;
    const interval = setInterval(() => {
      step++;
      if (step < LIVENESS_SEQUENCE.length) {
        setCurrentStepIndex(step);
      } else {
        clearInterval(interval);
        setIsRunning(false);
        setIsDone(true);
      }
    }, 1600);
  };

  const currentInstruction = LIVENESS_SEQUENCE[currentStepIndex];

  const handleFinish = () => {
    if (!isDone) return;
    // Buat token acak liveness check
    const token = `LIVE_${Date.now()}_${Math.random().toString(36).substring(2, 9).toUpperCase()}`;
    onComplete({ tokenLiveness: token });
  };

  return (
    <div className="w-full max-w-[1100px] min-h-[calc(100vh-50px)] mx-auto p-6 sm:p-10 lg:p-12 flex flex-col justify-between relative bg-white border border-[#e2ece1] rounded-[26px] shadow-2xl overflow-hidden animate-fadeIn">
      {/* Background radial accent */}
      <div className="absolute -right-48 top-20 w-[460px] h-[460px] rounded-full bg-[#7ed957]/10 blur-3xl pointer-events-none" />

      {/* HEADER: Tombol Kembali & Stepper */}
      <header className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-4 mb-6 pb-4 border-b border-[#edf4ec]">
        <button
          type="button"
          onClick={onBack}
          className="self-start sm:self-auto px-3.5 py-2 rounded-xl border border-[#dce8de] bg-white text-xs font-bold text-[#41636a] hover:bg-[#f7fcf3] hover:border-[#a8d59a] transition-all flex items-center gap-2 cursor-pointer"
        >
          <span>←</span>
          <span>Kembali</span>
        </button>

        {/* Stepper: Step 1 Done, Step 2 Active */}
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

        {/* Placeholder spacer */}
        <div className="hidden sm:block w-20" />
      </header>

      {/* MAIN CONTENT: Terpusat */}
      <main className="relative z-10 max-w-2xl w-full mx-auto flex-1 flex flex-col justify-center space-y-5 my-4">
        <div className="text-center space-y-1">
          <p className="text-[11px] font-black tracking-widest text-[#009339] uppercase">
            LANGKAH 02 DARI 02
          </p>
          <h1 className="text-2xl sm:text-3xl font-black font-['Raleway'] text-[#022f3a] tracking-tight">
            Verifikasi wajah
          </h1>
          <p className="text-xs sm:text-sm text-[#647b80] max-w-lg mx-auto leading-relaxed">
            Arahkan wajah ke tengah bingkai dan ikuti instruksi sederhana untuk menyelesaikan pemeriksaan identitas.
          </p>
        </div>

        {/* Hint banner */}
        <div className="p-3.5 sm:p-4 rounded-xl border border-[#ffd5d2] border-l-4 border-l-[#e75d58] bg-[#fff5f4] text-xs text-[#526468] flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-[#e75d58] shrink-0" />
          <span>
            Lepas kacamata hitam atau penutup wajah, hindari cahaya dari belakang, dan ikuti arahan pada layar.
          </span>
        </div>

        {/* Area Pemindaian Wajah Oval */}
        <div className="relative w-full h-72 sm:h-80 rounded-2xl overflow-hidden bg-gradient-to-br from-[#0b6964] via-[#07515a] to-[#032f3b] flex items-center justify-center text-white shadow-inner">
          {/* Subtle noise */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_center,white_1px,transparent_1px)] bg-[size:15px_15px]" />

          {/* Oval Frame */}
          <div
            className={`relative w-[185px] sm:w-[200px] h-[235px] sm:h-[250px] border-2 rounded-[48%_48%_45%_45%] flex flex-col items-center justify-center transition-all duration-300 z-10 ${
              isDone
                ? "border-[#7ed957] shadow-[0_0_0_999px_rgba(0,0,0,0.22),0_0_35px_rgba(126,217,87,0.6)]"
                : isRunning
                ? "border-[#7ed957] animate-pulse shadow-[0_0_0_999px_rgba(0,0,0,0.22),0_0_30px_rgba(126,217,87,0.45)]"
                : "border-[#b7f39a]/80 shadow-[0_0_0_999px_rgba(0,0,0,0.22)]"
            }`}
          >
            {/* Mata bantu indikator */}
            <span className="absolute top-[40%] left-[32%] w-2 h-2 rounded-full bg-[#b7f39a] shadow-[0_0_10px_#b7f39a]" />
            <span className="absolute top-[40%] right-[32%] w-2 h-2 rounded-full bg-[#b7f39a] shadow-[0_0_10px_#b7f39a]" />

            {isDone ? (
              <CheckCircle2 className="w-12 h-12 text-[#7ed957] animate-bounce" />
            ) : isRunning ? (
              <div className="text-center px-4">
                <span className="text-xs font-black tracking-wider text-[#bcf597] block uppercase animate-pulse">
                  {currentInstruction.guide}
                </span>
              </div>
            ) : (
              <span className="text-[11px] font-bold text-[#bcf597]/90 text-center px-4">
                Posisikan wajah di dalam oval
              </span>
            )}
          </div>

          <span className="absolute bottom-3 text-[10px] font-bold tracking-wider text-[#d4e8df] z-20">
            {isRunning ? currentInstruction.guide : "PEMINDAIAN BIOMETRIK LIVENESS"}
          </span>
        </div>

        {/* Petunjuk Langkah Berjalan (Instruction Card) */}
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

        {/* Action Button: Mulai Scan Wajah */}
        <div className="flex justify-center">
          <button
            type="button"
            disabled={isRunning}
            onClick={handleStartScan}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#7ed957] text-[#17452e] text-xs font-black hover:bg-[#6dca49] transition-all flex items-center justify-center gap-2 cursor-pointer shadow-md shadow-[#7ed957]/20 active:scale-98 disabled:opacity-50"
          >
            {isRunning ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Memproses pemeriksaan ({currentStepIndex + 1}/{LIVENESS_SEQUENCE.length})...</span>
              </>
            ) : isDone ? (
              <>
                <RefreshCw className="w-4 h-4 stroke-[2.2]" />
                <span>Ulangi scan wajah</span>
              </>
            ) : (
              <>
                <Camera className="w-4 h-4 stroke-[2.2]" />
                <span>Mulai scan wajah</span>
              </>
            )}
          </button>
        </div>

        {/* Indikator Selesai */}
        {isDone && (
          <div className="p-3 rounded-xl bg-[#eaf8e5] border border-[#c3e6be] text-xs text-[#276b42] flex items-center justify-center gap-2 text-center animate-fadeIn">
            <CheckCircle2 className="w-4 h-4 text-[#009339]" />
            <span className="font-bold">Verifikasi wajah berhasil diselesaikan. Klik &quot;Selesai&quot; untuk mengaktifkan akunmu.</span>
          </div>
        )}
      </main>

      {/* FOOTER: Tombol Selesai */}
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
            <span>Mengaktifkan Akun...</span>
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
