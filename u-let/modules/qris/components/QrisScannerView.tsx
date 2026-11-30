"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Zap,
  Image as ImageIcon,
  Camera,
  QrCode,
  Sparkles,
  ShieldCheck,
  RefreshCw,
} from "lucide-react";
import { QrisMerchantPayload, QrisPromoItem } from "../types";

interface QrisScannerViewProps {
  onScanComplete: (payload: QrisMerchantPayload) => void;
  onOpenPromoHub: () => void;
  activePromoCount: number;
}

export function QrisScannerView({
  onScanComplete,
  onOpenPromoHub,
  activePromoCount,
}: QrisScannerViewProps) {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isFlashActive, setIsFlashActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Stop camera on unmount
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []);

  const handleToggleCamera = async () => {
    if (isCameraActive) {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
      setIsCameraActive(false);
      setCameraError(null);
      return;
    }

    try {
      setCameraError(null);
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: "environment", width: { ideal: 1280 }, height: { ideal: 720 } },
          });
        } catch {
          // Fallback jika facingMode environment tidak ada (misalnya pada kamera laptop/desktop)
          stream = await navigator.mediaDevices.getUserMedia({ video: true });
        }

        streamRef.current = stream;
        setIsCameraActive(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch((e) => console.warn("Video play error:", e));
        }
      } else {
        setCameraError("Kamera tidak didukung pada browser ini.");
      }
    } catch (err: any) {
      console.warn("Camera access denied or unavailable:", err);
      setCameraError("Izin kamera tidak diberikan atau perangkat tidak memiliki kamera aktif.");
      setIsCameraActive(false);
    }
  };

  const handleToggleFlash = async () => {
    setIsFlashActive((prev) => !prev);
    if (streamRef.current) {
      const track = streamRef.current.getVideoTracks()[0];
      if (track && "applyConstraints" in track) {
        try {
          await (track as any).applyConstraints({
            advanced: [{ torch: !isFlashActive }],
          });
        } catch (e) {
          console.log("Torch constraint not supported on this device");
        }
      }
    }
  };

  const handleTriggerUpload = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Simulate reading QRIS from image file
      onScanComplete({
        merchantName: "Kedai Kopi Pagi",
        nmid: "ID1020031182211",
        acquirer: "GoPay Merchant",
        city: "Jakarta Selatan",
        billAmount: 75000,
        metodePemindaian: "GALLERY_UPLOAD",
        rawPayload: `00020101021226610016ID.CO.GOPAY.WWW01189360091100200311825204581253033605405750005802ID5915Kedai Kopi Pagi6015Jakarta Selatan`,
      });
    }
  };

  const handleScanDemo = () => {
    onScanComplete({
      merchantName: "Kedai Kopi Pagi",
      nmid: "ID1020031182211",
      acquirer: "GoPay Merchant",
      city: "Jakarta Selatan",
      billAmount: 75000,
      metodePemindaian: "DEMO_SCAN",
      rawPayload: `00020101021226610016ID.CO.GOPAY.WWW01189360091100200311825204581253033605405750005802ID5915Kedai Kopi Pagi6015Jakarta Selatan`,
    });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
      {/* Page Intro */}
      <div className="mb-6 flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <div className="inline-flex items-center gap-2 text-[11px] font-extrabold uppercase tracking-wider text-[#009339]">
            <Sparkles className="h-3.5 w-3.5" />
            <span>QRIS Scanner & Smart Auto-Split Engine</span>
          </div>
          <h1 className="mt-1 font-heading text-2xl font-extrabold text-[#022f3a] sm:text-3xl">
            Pindai & Bayar QRIS
          </h1>
          <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#62777b] sm:text-sm">
            Arahkan kamera ke kode QRIS fisik atau unggah dari galeri. U-LET
            secara cerdas memilih promo terbaik dan membagi saldo pembayaran
            secara atomik.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#cbe5c2] bg-[#edf8e9] px-3.5 py-1.5 text-xs font-bold text-[#1f793b] md:self-auto">
          <ShieldCheck className="h-4 w-4 text-[#009339]" />
          <span>SNAP BI Atomic Settlement 🔒</span>
        </div>
      </div>

      {/* Main Scanner Card */}
      <div className="relative overflow-hidden rounded-3xl border border-[#dfeae2] bg-gradient-to-b from-white to-[#fbfdfa] p-5 shadow-xl shadow-[#022f3a]/5 sm:p-7">
        {/* Card Header & Controls */}
        <div className="flex items-center justify-between border-b border-[#eef5eb] pb-4">
          <div>
            <h2 className="font-heading text-lg font-bold text-[#022f3a]">
              Pindai kode QR
            </h2>
            <p className="text-xs text-[#81928d]">
              Posisikan kode QR di dalam bingkai pemindaian
            </p>
          </div>

          <div className="flex items-center gap-2">
            {/* Promo Hub Button di Top Toolbar Sesuai MU 8 */}
            <button
              onClick={onOpenPromoHub}
              type="button"
              title="Buka Promo Hub"
              className="flex items-center gap-1.5 rounded-xl border border-[#cde7c7] bg-[#edf8e9] px-3 py-1.5 text-xs font-bold text-[#1b7a3a] transition hover:bg-[#e2f3dc] active:scale-95 shadow-2xs"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#009339]" />
              <span>Promo Hub ({activePromoCount})</span>
            </button>

            {/* Flash toggle */}
            <button
              onClick={handleToggleFlash}
              type="button"
              title="Aktifkan / Matikan Lampu Senter"
              className={`grid h-9 w-9 place-items-center rounded-xl border transition ${
                isFlashActive
                  ? "border-[#f5c85b] bg-[#fff8e7] text-[#946800]"
                  : "border-[#dce8e2] bg-white text-[#42676c] hover:bg-[#f2f8f0]"
              }`}
            >
              <Zap className="h-4 w-4" />
            </button>

            {/* Upload Gallery */}
            <button
              onClick={handleTriggerUpload}
              type="button"
              title="Unggah Gambar QR dari Galeri"
              className="flex items-center gap-1.5 rounded-xl border border-[#dce8e2] bg-white px-3 py-1.5 text-xs font-bold text-[#31565c] transition hover:bg-[#f2f8f0] active:scale-95"
            >
              <ImageIcon className="h-4 w-4 text-[#009339]" />
              <span className="hidden sm:inline">Galeri</span>
            </button>
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
            />
          </div>
        </div>

        {/* Viewfinder Area */}
        <div className="relative mx-auto my-6 flex aspect-square w-full max-w-sm items-center justify-center overflow-hidden rounded-3xl bg-[radial-gradient(circle_at_50%_42%,#174d52,#052f3b_75%)] shadow-inner">
          {/* Decorative scanner rings */}
          <div className="pointer-events-none absolute inset-0 rounded-3xl border border-[#7ed957]/15" />
          <div className="pointer-events-none absolute h-3/4 w-3/4 rounded-2xl border border-[#7ed957]/10" />

          {/* Live Video Feed - Selalu ter-mount agar stream kamera tersambung seketika */}
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
              isCameraActive ? "opacity-100 z-0" : "opacity-0 pointer-events-none"
            }`}
          />

          {/* Target Framing Box */}
          <div className="relative z-10 flex h-2/3 w-2/3 items-center justify-center pointer-events-none">
            {/* 4 Neon Lime Corner Brackets */}
            <span className="absolute top-0 left-0 h-8 w-8 rounded-tl-xl border-t-4 border-l-4 border-[#7ed957] shadow-[0_0_12px_rgba(126,217,87,0.5)]" />
            <span className="absolute top-0 right-0 h-8 w-8 rounded-tr-xl border-t-4 border-r-4 border-[#7ed957] shadow-[0_0_12px_rgba(126,217,87,0.5)]" />
            <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-xl border-b-4 border-l-4 border-[#7ed957] shadow-[0_0_12px_rgba(126,217,87,0.5)]" />
            <span className="absolute bottom-0 right-0 h-8 w-8 rounded-br-xl border-b-4 border-r-4 border-[#7ed957] shadow-[0_0_12px_rgba(126,217,87,0.5)]" />

            {/* Moving Laser Beam */}
            <div className="absolute inset-x-2 h-0.5 animate-bounce bg-gradient-to-r from-transparent via-[#7ed957] to-transparent shadow-[0_0_15px_#7ed957]" />

            {/* QR Illustration if Camera inactive */}
            {!isCameraActive && (
              <div className="flex flex-col items-center justify-center text-[#c5edd0]/40">
                <QrCode className="h-24 w-24 stroke-[1.2]" />
                <span className="mt-2 text-[11px] font-semibold tracking-wider text-[#b3dec0]/70">
                  QRIS STANDAR NASIONAL
                </span>
              </div>
            )}
          </div>

          <div className="absolute bottom-3 z-10 text-center text-[10px] font-medium tracking-wide text-[#cce3da]/80 pointer-events-none">
            {isCameraActive ? "Arahkan kamera ke kode QRIS" : "Arahkan kamera tepat ke barcode QRIS"}
          </div>
        </div>

        {cameraError && (
          <div className="mb-4 rounded-xl bg-[#fff0ef] p-3 text-center text-xs font-semibold text-[#b5423d]">
            {cameraError}
          </div>
        )}

        {/* Action Buttons Below Viewfinder */}
        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={handleToggleCamera}
            type="button"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#dce8e2] bg-white px-5 text-xs font-bold text-[#022f3a] shadow-xs transition hover:bg-[#edf5e8] active:scale-95"
          >
            <Camera className="h-4 w-4 text-[#009339]" />
            <span>{isCameraActive ? "Nonaktifkan Kamera" : "Aktifkan Kamera"}</span>
          </button>

          <button
            onClick={handleScanDemo}
            type="button"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#7ed957] px-6 text-xs font-bold text-[#063c43] shadow-md shadow-[#7ed957]/30 transition hover:bg-[#8ee267] hover:shadow-lg active:scale-95"
          >
            <RefreshCw className="h-4 w-4" />
            <span>Scan Demo (Kedai Kopi Pagi)</span>
          </button>
        </div>
      </div>
    </div>
  );
}
