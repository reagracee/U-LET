"use client";

import React, { useEffect, useRef, useState } from "react";
import { AlertCircle, RefreshCw, X } from "lucide-react";
import { NewsArticleItem } from "../types";

interface ArticleDetailModalProps {
  isOpen: boolean;
  article: NewsArticleItem | null;
  errorMsg?: string | null;
  onRetry?: () => void;
  onClose: () => void;
}

function formatFullIndonesianDate(date: Date): string {
  if (!date || Number.isNaN(date.getTime()) || date.getTime() === 0) {
    return "Sabtu, 05 Desember 2026";
  }
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Jakarta",
  }).format(date);
}

export const ArticleDetailModal: React.FC<ArticleDetailModalProps> = ({
  isOpen,
  article,
  errorMsg,
  onRetry,
  onClose,
}) => {
  const scrollBodyRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const [openedDate, setOpenedDate] = useState<Date>(() => new Date(0));

  useEffect(() => {
    if (!isOpen) return;
    const t = setTimeout(() => {
      setOpenedDate(new Date());
      if (scrollBodyRef.current) {
        scrollBodyRef.current.scrollTop = 0;
      }
      closeBtnRef.current?.focus();
    }, 0);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      clearTimeout(t);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, article?.id, onClose]);

  if (!isOpen) return null;

  const imgUrl = article?.imageUrl || "";
  const imgFailed = !imgUrl || failedSrc === imgUrl;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={article?.title || "Detail Artikel U-LET"}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#02191e]/60 backdrop-blur-sm p-2.5 sm:p-5"
    >
      <div className="w-full max-w-[780px] h-[min(90dvh,880px)] rounded-2xl bg-white shadow-[0_28px_64px_rgba(2,25,30,0.34)] flex flex-col overflow-hidden border border-[#e3ece5]">
        {/* Error state bila gagal memuat konten artikel (BR-08 / AC-10) */}
        {errorMsg || !article ? (
          <>
            <div className="p-4 flex justify-end border-b border-[#edf3ee]">
              <button
                ref={closeBtnRef}
                type="button"
                aria-label="Tutup modal artikel"
                onClick={onClose}
                className="w-9 h-9 rounded-full bg-[#f4f8f5] text-[#284d49] grid place-items-center hover:bg-[#e5f2e6] transition"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-[#fff2f0] text-[#c94a4a] grid place-items-center">
                <AlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-heading font-extrabold text-[#022f3a]">
                Gagal Memuat Artikel
              </h3>
              <p className="text-xs text-[#698084] max-w-md leading-relaxed">
                {errorMsg ||
                  "Konten artikel tidak tersedia atau terjadi gangguan koneksi. Silakan coba kembali."}
              </p>
              {onRetry && (
                <button
                  type="button"
                  onClick={onRetry}
                  className="mt-1 inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#7ed957] text-[#022f3a] text-xs font-extrabold hover:bg-[#8be167] transition"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Coba Lagi</span>
                </button>
              )}
            </div>
            <footer className="px-6 py-4 border-t border-[#e8eee9] bg-white shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="w-full h-11 rounded-xl border border-[#d6e4da] bg-[#f7fbf7] text-[#173f44] text-xs font-bold hover:bg-[#eaf6e8] transition"
              >
                Tutup artikel
              </button>
            </footer>
          </>
        ) : (
          <>
            {/* Scrollable Body (Cover ikut di bagian paling atas modal sesuai WF 22) */}
            <div
              ref={scrollBodyRef}
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain"
            >
              {/* Cover Image Top */}
              <div
                className="relative w-full h-52 sm:h-64 overflow-hidden bg-gradient-to-br from-[#073842] to-[#0b7657]"
              >
                {!imgFailed && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={imgUrl}
                    alt={article.imageAlt || article.title}
                    onError={() => setFailedSrc(imgUrl)}
                    className="w-full h-full object-cover"
                  />
                )}
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#021f25]/70 via-transparent to-[#021f25]/25 pointer-events-none"
                />

                {/* Label U-LET JOURNAL kiri bawah cover */}
                <span className="absolute left-5 bottom-4 z-10 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#022f3a]/70 backdrop-blur-md border border-white/20 text-[#cbf6b2] text-[10px] font-extrabold tracking-[0.14em] uppercase">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#7ed957]" />
                  U-LET JOURNAL
                </span>

                {/* Tombol Close X kanan atas cover */}
                <button
                  ref={closeBtnRef}
                  type="button"
                  aria-label="Tutup modal artikel"
                  onClick={onClose}
                  className="absolute right-4 top-4 z-10 w-9 h-9 rounded-full bg-[#022026]/55 backdrop-blur-md border border-white/25 text-white grid place-items-center hover:bg-[#022026]/80 transition"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              {/* Konten Artikel */}
              <article className="px-5 py-6 sm:px-8 sm:py-7 space-y-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="px-3 py-1 rounded-full bg-[#e6f6df] text-[#1d783d] text-[10px] font-extrabold tracking-[0.08em] uppercase">
                      {article.categoryLabel}
                    </span>
                    <span className="text-xs font-medium text-[#6f8588]">
                      · {article.readTimeLabel}
                    </span>
                  </div>

                  <h2 className="text-xl sm:text-2xl font-heading font-extrabold text-[#022f3a] leading-snug tracking-tight">
                    {article.title}
                  </h2>
                </div>

                {/* Baris Penulis & Tanggal Indonesia Aktual */}
                <div className="flex flex-wrap items-center justify-between gap-3 py-3 border-y border-[#edf3ee]">
                  <div className="flex items-center gap-2.5">
                    <span className="w-9 h-9 rounded-xl bg-[#e7f4e4] text-[#1e6a3c] font-heading font-extrabold text-xs grid place-items-center shrink-0">
                      {article.authorInitials}
                    </span>
                    <div>
                      <strong className="block text-xs font-bold text-[#022f3a]">
                        {article.authorName}
                      </strong>
                      <small className="block text-[11px] text-[#73878a]">
                        {article.authorOrg}
                      </small>
                    </div>
                  </div>
                  <span className="text-[11px] font-medium text-[#6d8285]">
                    {formatFullIndonesianDate(openedDate)}
                  </span>
                </div>

                {/* Catatan Dummy sesuai WF 22 baris 288 */}
                <div className="px-4 py-3 rounded-xl bg-[#f5faf4] border border-[#dcecd6] text-xs text-[#4e6d61] leading-relaxed">
                  <strong className="text-[#19653a]">Konten dummy.</strong>{" "}
                  Artikel ini hanya contoh tampilan untuk kebutuhan prototype
                  dan bukan publikasi resmi.
                </div>

                {/* Isi Paragraf Panjang */}
                <div className="space-y-4 text-sm text-[#244348] leading-[1.8]">
                  {article.paragraphs.map((paragraph, idx) => (
                    <p key={idx}>{paragraph}</p>
                  ))}
                </div>

                {/* Kredit Foto */}
                {article.imageCredit && (
                  <p className="pt-3 border-t border-[#f0f4f1] text-[11px] text-[#839698]">
                    Sumber ilustrasi: {article.imageCredit}
                  </p>
                )}
              </article>
            </div>

            {/* Footer Non-Scroll */}
            <footer className="px-5 py-3.5 sm:px-7 bg-white border-t border-[#e8eee9] shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="w-full h-11 rounded-xl bg-[#7ed957] hover:bg-[#8be167] border border-[#6bc648] text-[#022f3a] text-xs font-extrabold transition cursor-pointer"
              >
                Tutup artikel
              </button>
            </footer>
          </>
        )}
      </div>
    </div>
  );
};
