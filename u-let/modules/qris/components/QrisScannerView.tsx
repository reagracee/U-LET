"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import jsQR from "jsqr";
import { Camera, Flashlight, ImageUp, QrCode } from "lucide-react";
import { QrisMerchantPayload } from "../types";

interface DetectedBarcode {
  rawValue?: string;
}

interface BarcodeDetectorInstance {
  detect: (source: ImageBitmapSource) => Promise<DetectedBarcode[]>;
}

interface BarcodeDetectorCtor {
  new (options?: { formats?: string[] }): BarcodeDetectorInstance;
}

interface QrisScannerViewProps {
  onScanComplete: (merchant: QrisMerchantPayload) => void;
}

/**
 * Parser payload standar QRIS (EMVCo TLV tags)
 */
function parseEmvQris(raw: string): QrisMerchantPayload {
  const tags: Record<string, string> = {};
  let i = 0;
  while (i + 4 <= raw.length) {
    const tag = raw.slice(i, i + 2);
    const len = parseInt(raw.slice(i + 2, i + 4), 10);
    if (Number.isNaN(len) || i + 4 + len > raw.length) break;
    tags[tag] = raw.slice(i + 4, i + 4 + len);
    i += 4 + len;
  }

  let nmid = "ID1020031182211";
  let acquirer = "QRIS National";
  for (const tid of ["26", "27", "51"]) {
    const val = tags[tid];
    if (val) {
      let j = 0;
      const sub: Record<string, string> = {};
      while (j + 4 <= val.length) {
        const st = val.slice(j, j + 2);
        const sl = parseInt(val.slice(j + 2, j + 4), 10);
        if (Number.isNaN(sl) || j + 4 + sl > val.length) break;
        sub[st] = val.slice(j + 4, j + 4 + sl);
        j += 4 + sl;
      }
      if (sub["02"]) nmid = sub["02"];
      else if (sub["01"] && sub["01"].length > 8) nmid = sub["01"];
      if (sub["00"]) {
        const rev = sub["00"].toUpperCase();
        if (rev.includes("GOPAY") || rev.includes("GOJEK")) acquirer = "GoPay Merchant";
        else if (rev.includes("OVO")) acquirer = "OVO Merchant";
        else if (rev.includes("DANA")) acquirer = "DANA Merchant";
        else if (rev.includes("SHOPEE")) acquirer = "ShopeePay Merchant";
        else if (rev.includes("BCA")) acquirer = "BCA QRIS";
      }
    }
  }

  const parsedAmount = tags["54"]
    ? Math.round(parseFloat(tags["54"].replace(/[^0-9.]/g, "")))
    : 0;

  return {
    merchantName: tags["59"] || "Merchant QRIS",
    nmid,
    acquirer,
    city: tags["60"] || "Jakarta",
    billAmount: parsedAmount > 0 ? parsedAmount : 50000,
    rawPayload: raw,
  };
}

export function QrisScannerView({ onScanComplete }: QrisScannerViewProps) {
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isFlashOn, setIsFlashOn] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scanNotice, setScanNotice] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastScanAtRef = useRef<number>(0);

  const stopCamera = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setIsFlashOn(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  const handlePayloadDetected = useCallback(
    (rawText: string, method: "LIVE_CAMERA" | "GALLERY_UPLOAD") => {
      stopCamera();
      const trimmed = rawText.trim();
      const isLikelyEmv = trimmed.startsWith("0002") && trimmed.length > 20;

      if (isLikelyEmv) {
        const parsed = parseEmvQris(trimmed);
        const hasEmbeddedAmount = /54\d{2}/.test(trimmed) && parsed.billAmount > 0;
        onScanComplete({
          ...parsed,
          billAmount: hasEmbeddedAmount ? parsed.billAmount : 0,
          hasEmbeddedAmount,
          metodePemindaian: method,
        });
        return;
      }

      // Coba parse bila QR berformat JSON terstruktur
      if (trimmed.startsWith("{")) {
        try {
          const obj = JSON.parse(trimmed) as {
            merchantName?: string;
            nmid?: string;
            acquirer?: string;
            city?: string;
            billAmount?: number;
          };
          if (obj.merchantName) {
            const parsedBill = Number(obj.billAmount) || 0;
            onScanComplete({
              merchantName: String(obj.merchantName).slice(0, 60),
              nmid: obj.nmid || "ID1020031182211",
              acquirer: obj.acquirer || "QRIS Merchant",
              city: obj.city || "Jakarta",
              billAmount: parsedBill > 0 ? parsedBill : 0,
              hasEmbeddedAmount: parsedBill > 0,
              rawPayload: trimmed,
              metodePemindaian: method,
            });
            return;
          }
        } catch {
          // Bukan JSON valid — lanjut sebagai teks/URL QR biasa
        }
      }

      // QR non-EMV (URL atau teks merchant) -> lanjut ke step input nominal (MU 10 style)
      let displayMerchant = trimmed;
      if (/^https?:\/\//i.test(trimmed)) {
        try {
          displayMerchant = new URL(trimmed).hostname;
        } catch {
          displayMerchant = trimmed.slice(0, 40);
        }
      } else if (trimmed.length > 40) {
        displayMerchant = `${trimmed.slice(0, 37)}...`;
      }

      onScanComplete({
        merchantName: displayMerchant || "Merchant QRIS",
        nmid: "ID1020031182211",
        acquirer: "QRIS Merchant",
        city: "Indonesia",
        billAmount: 0,
        hasEmbeddedAmount: false,
        rawPayload: trimmed,
        metodePemindaian: method,
      });
    },
    [onScanComplete, stopCamera]
  );

  const decodeCanvasWithJsQr = (
    canvas: HTMLCanvasElement,
    source: CanvasImageSource,
    srcW: number,
    srcH: number
  ): string | null => {
    const maxDim = 720;
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    if (canvas.width !== targetW) canvas.width = targetW;
    if (canvas.height !== targetH) canvas.height = targetH;

    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;

    ctx.drawImage(source, 0, 0, targetW, targetH);
    const imageData = ctx.getImageData(0, 0, targetW, targetH);
    const qrResult = jsQR(imageData.data, imageData.width, imageData.height, {
      inversionAttempts: "attemptBoth",
    });

    return qrResult?.data?.trim() || null;
  };

  const scanFrameLoop = async (frameTime: number) => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !streamRef.current) return;

    if (
      frameTime - lastScanAtRef.current >= 110 &&
      video.readyState >= video.HAVE_CURRENT_DATA &&
      video.videoWidth > 0 &&
      video.videoHeight > 0
    ) {
      lastScanAtRef.current = frameTime;

      // 1. Decode menggunakan jsQR (bekerja lintas seluruh browser desktop/mobile)
      if (canvas) {
        try {
          const decoded = decodeCanvasWithJsQr(
            canvas,
            video,
            video.videoWidth,
            video.videoHeight
          );
          if (decoded) {
            handlePayloadDetected(decoded, "LIVE_CAMERA");
            return;
          }
        } catch {
          // Abaikan frame yang gagal diekstrak & coba frame berikutnya
        }
      }

      // 2. Cadangan native BarcodeDetector bila tersedia
      const Detector = (
        window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }
      ).BarcodeDetector;
      if (Detector) {
        try {
          const detector = new Detector({ formats: ["qr_code"] });
          const codes = await detector.detect(video);
          const match = codes.find((c) => Boolean(c.rawValue));
          if (match?.rawValue) {
            handlePayloadDetected(match.rawValue, "LIVE_CAMERA");
            return;
          }
        } catch {
          // Lanjutkan loop frame berikutnya
        }
      }
    }

    rafRef.current = requestAnimationFrame((ts) => {
      void scanFrameLoop(ts);
    });
  };

  const handleToggleCamera = async () => {
    if (isCameraActive) {
      stopCamera();
      setScanNotice(null);
      return;
    }

    setScanError(null);
    setScanNotice(null);

    try {
      if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
        setScanError(
          "Perangkat ini tidak mendukung akses kamera langsung. Gunakan tombol Upload QR atau Scan Demo."
        );
        return;
      }

      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: "environment" } },
          audio: false,
        });
      } catch {
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }

      streamRef.current = stream;
      lastScanAtRef.current = 0;
      setIsCameraActive(true);
      setScanNotice("Arahkan kode QR ke dalam bingkai pemindaian.");

      requestAnimationFrame(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        rafRef.current = requestAnimationFrame((ts) => {
          void scanFrameLoop(ts);
        });
      });
    } catch {
      setScanError(
        "Izin kamera ditolak atau kamera tidak tersedia. Pastikan izin kamera aktif di browser Anda."
      );
      setIsCameraActive(false);
    }
  };

  const handleToggleFlash = async () => {
    const nextFlash = !isFlashOn;
    setIsFlashOn(nextFlash);

    if (streamRef.current) {
      const videoTrack = streamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        try {
          const capabilities = videoTrack.getCapabilities?.() as
            | MediaTrackCapabilities & { torch?: boolean }
            | undefined;
          if (capabilities?.torch) {
            await videoTrack.applyConstraints({
              advanced: [{ torch: nextFlash } as MediaTrackConstraintSet],
            });
          }
        } catch {
          // Torch constraint tidak didukung di sebagian webcam desktop
        }
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScanError(null);
    setScanNotice("Membaca kode QR dari gambar...");

    const Detector = (
      window as unknown as { BarcodeDetector?: BarcodeDetectorCtor }
    ).BarcodeDetector;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = async () => {
        const offscreen = document.createElement("canvas");
        try {
          const decoded = decodeCanvasWithJsQr(
            offscreen,
            img,
            img.naturalWidth || img.width,
            img.naturalHeight || img.height
          );
          if (decoded) {
            setScanNotice(null);
            handlePayloadDetected(decoded, "GALLERY_UPLOAD");
            return;
          }
        } catch {
          // Lanjut ke BarcodeDetector bila tersedia
        }

        if (Detector) {
          try {
            const detector = new Detector({ formats: ["qr_code"] });
            const codes = await detector.detect(img);
            const match = codes.find((c) => Boolean(c.rawValue));
            if (match?.rawValue) {
              setScanNotice(null);
              handlePayloadDetected(match.rawValue, "GALLERY_UPLOAD");
              return;
            }
          } catch {
            // Abaikan error BarcodeDetector
          }
        }

        setScanNotice(null);
        setScanError(
          `Kode QR tidak terbaca pada "${file.name}". Pastikan kode QR terlihat jelas.`
        );
      };
      img.onerror = () => {
        setScanNotice(null);
        setScanError("Format gambar tidak didukung atau file rusak.");
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleDemoScan = () => {
    stopCamera();
    setScanError(null);
    setScanNotice(null);
    onScanComplete({
      merchantName: "Kedai Kopi Pagi",
      nmid: "ID1020031182211",
      acquirer: "GoPay Merchant",
      city: "Jakarta",
      billAmount: 50000,
      hasEmbeddedAmount: true,
      rawPayload:
        "00020101021126570016ID.CO.GOPAY.WWW0215ID10200311822110303UME5204581453033605405500005802ID5915Kedai Kopi Pagi6007Jakarta6304A1B2",
      metodePemindaian: "DEMO_SCAN",
    });
  };

  return (
    <section className="mx-auto w-full max-w-[1000px] px-4 pt-6 sm:px-6">
      {/* Canvas tersembunyi untuk ekstraksi frame jsQR */}
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />

      {/* SCAN CARD REV1 (Dark-teal gradient card sesuai persis MU 8_QRIS.html) */}
      <div
        className="relative overflow-hidden rounded-[24px] p-5 text-white shadow-[0_24px_60px_rgba(2,47,58,0.16)] sm:p-7"
        style={{
          background:
            "linear-gradient(155deg, #074148 0%, #085d50 56%, #0b7952 100%)",
        }}
      >
        {/* Top Row: Centered "Pindai kode QR" + kanan hanya tombol Flash & Upload QR */}
        <div className="relative mb-4 flex min-h-9 items-center justify-center">
          <b className="font-heading text-base font-extrabold tracking-tight text-white sm:text-[17px]">
            Pindai kode QR
          </b>

          <div className="absolute right-0 top-0 flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleFlash}
              aria-label="Lampu kilat"
              title="Aktifkan/Matikan Senter"
              className={`grid h-9 w-9 place-items-center rounded-xl border transition active:scale-95 ${
                isFlashOn
                  ? "border-[#7ed957] bg-[#7ed957]/25 text-[#d4ffbd]"
                  : "border-white/20 bg-white/10 text-white hover:bg-white/20"
              }`}
            >
              <Flashlight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              aria-label="Upload gambar QR"
              title="Upload gambar QR"
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/20 bg-white/10 text-white transition hover:bg-white/20 active:scale-95"
            >
              <ImageUp className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Camera Viewport (.qr-viewport) */}
        <div className="relative mx-auto flex h-[320px] w-full max-w-[780px] items-center justify-center overflow-hidden rounded-[22px] border border-white/15 bg-[#021e24] shadow-inner sm:h-[360px]">
          {/* Subtle radial background glow */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(circle at 50% 45%, rgba(126,217,87,0.14), rgba(2,30,36,0.92) 72%)",
            }}
          />

          {/* Live camera video element */}
          <video
            ref={videoRef}
            playsInline
            muted
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
              isCameraActive ? "opacity-100" : "opacity-0"
            }`}
          />

          {/* Flash overlay illumination fallback */}
          {isFlashOn && (
            <div className="pointer-events-none absolute inset-0 bg-white/15" />
          )}

          {/* QR Reticle Corners (.qr-frame) */}
          <div className="relative z-10 h-[210px] w-[210px] sm:h-[236px] sm:w-[236px]">
            <span className="absolute top-0 left-0 h-8 w-8 rounded-tl-[16px] border-t-4 border-l-4 border-[#7ed957]" />
            <span className="absolute top-0 right-0 h-8 w-8 rounded-tr-[16px] border-t-4 border-r-4 border-[#7ed957]" />
            <span className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-[16px] border-b-4 border-l-4 border-[#7ed957]" />
            <span className="absolute right-0 bottom-0 h-8 w-8 rounded-br-[16px] border-r-4 border-b-4 border-[#7ed957]" />

            {isCameraActive ? (
              <div className="absolute inset-x-3 top-1/2 h-0.5 -translate-y-1/2 animate-pulse bg-gradient-to-r from-transparent via-[#7ed957] to-transparent shadow-[0_0_14px_#7ed957]" />
            ) : (
              <div className="flex h-full flex-col items-center justify-center px-4 text-center">
                <QrCode className="mb-2 h-11 w-11 text-[#9de67c]/90" />
                <span className="text-xs font-semibold leading-snug text-[#cde7da]">
                  Klik &ldquo;Aktifkan Kamera&rdquo; atau &ldquo;Scan Demo&rdquo;
                </span>
              </div>
            )}
          </div>

          {/* Camera status notice */}
          {(scanNotice || scanError) && (
            <div
              className={`absolute bottom-3 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full px-3.5 py-1 text-[11px] font-bold shadow-md ${
                scanError
                  ? "bg-[#fff0ef] text-[#b5423d]"
                  : "bg-[#042d33]/90 text-[#c9f7b0]"
              }`}
            >
              {scanError || scanNotice}
            </div>
          )}
        </div>

        {/* Scan Action Buttons (.scan-actions: 2 tombol sejajar persis MU 8) */}
        <div className="mx-auto mt-4 grid w-full max-w-[780px] grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={handleToggleCamera}
            className="flex h-11 items-center justify-center gap-2 rounded-[14px] border border-white/20 bg-white/10 px-4 text-[13px] font-bold text-white transition hover:bg-white/15 active:scale-[0.99]"
          >
            <Camera className="h-4 w-4" />
            <span>
              {isCameraActive ? "Matikan Kamera" : "Aktifkan Kamera"}
            </span>
          </button>

          <button
            type="button"
            onClick={handleDemoScan}
            className="flex h-11 items-center justify-center gap-2 rounded-[14px] bg-[#7ed957] px-4 text-[13px] font-extrabold text-[#073c43] shadow-lg shadow-[#022f3a]/25 transition hover:bg-[#8be365] active:scale-[0.99]"
          >
            <QrCode className="h-4 w-4" />
            <span>Scan Demo</span>
          </button>
        </div>
      </div>
    </section>
  );
}
