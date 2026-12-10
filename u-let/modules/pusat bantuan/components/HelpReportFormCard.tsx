"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, MessageSquareText, Send } from "lucide-react";
import { UletLoader } from "@/components/brand";
import { SupportCategoryOption } from "../types";

const FALLBACK_SUPPORT_CATEGORIES: SupportCategoryOption[] = [
  {
    id: "fallback-user-account",
    code: "USER_ACCOUNT",
    name: "Akun Pengguna",
    description: "Kendala data profil, akses masuk, atau informasi akun.",
  },
  {
    id: "fallback-linked-accounts",
    code: "LINKED_ACCOUNTS",
    name: "Akun Tertaut",
    description: "Kendala koneksi atau sinkronisasi e-wallet dan bank.",
  },
  {
    id: "fallback-balance-transaction",
    code: "BALANCE_TRANSACTION",
    name: "Saldo & Transaksi",
    description: "Kendala pembayaran, transfer, atau mutasi saldo.",
  },
  {
    id: "fallback-features-services",
    code: "FEATURES_SERVICES",
    name: "Fitur & Layanan",
    description: "Kendala layanan PPOB, Split Bill, Smart Budgeting, atau lainnya.",
  },
  {
    id: "fallback-identity-verification",
    code: "IDENTITY_VERIFICATION",
    name: "Verifikasi Identitas",
    description: "Kendala proses E-KYC KTP dan verifikasi status akun.",
  },
  {
    id: "fallback-security-privacy",
    code: "SECURITY_PRIVACY",
    name: "Keamanan & Privasi",
    description: "Kendala PIN keamanan, aktivitas mencurigakan, atau izin akun.",
  },
  {
    id: "fallback-others",
    code: "OTHERS",
    name: "Lainnya",
    description: "Kendala atau pertanyaan umum di luar kategori di atas.",
  },
];

interface HelpReportFormCardProps {
  categories: SupportCategoryOption[];
  isSubmitting: boolean;
  onSubmitValidReport: (payload: {
    categoryCode: string;
    referenceId: string;
    description: string;
  }) => Promise<boolean>;
}

export const HelpReportFormCard: React.FC<HelpReportFormCardProps> = ({
  categories,
  isSubmitting,
  onSubmitValidReport,
}) => {
  const categoryRef = useRef<HTMLButtonElement>(null);
  const dropdownWrapperRef = useRef<HTMLDivElement>(null);
  const descriptionRef = useRef<HTMLTextAreaElement>(null);

  const [categoryCode, setCategoryCode] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [referenceId, setReferenceId] = useState("");
  const [description, setDescription] = useState("");
  const [validationAttempted, setValidationAttempted] = useState(false);
  const [serverError, setServerError] = useState("");

  const effectiveCategories =
    categories.length > 0 ? categories : FALLBACK_SUPPORT_CATEGORIES;
  const selectedCategory = effectiveCategories.find(
    (c) => c.code === categoryCode
  );

  useEffect(() => {
    if (!dropdownOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        dropdownWrapperRef.current &&
        !dropdownWrapperRef.current.contains(e.target as Node)
      ) {
        setDropdownOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [dropdownOpen]);

  const categoryReady = categoryCode.trim().length > 0;
  const trimmedLength = description.trim().length;
  const descriptionReady = trimmedLength >= 10 && trimmedLength <= 1000;
  const isReady = categoryReady && descriptionReady;

  const showCategoryError = validationAttempted && !categoryReady;
  const showDescriptionError = validationAttempted && !descriptionReady;

  const missingLabels: string[] = [];
  if (showCategoryError) missingLabels.push("kategori kendala");
  if (showDescriptionError) missingLabels.push("deskripsi kendala");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");

    if (!isReady) {
      setValidationAttempted(true);
      const target = !categoryReady
        ? categoryRef.current
        : descriptionRef.current;
      if (target) {
        target.focus({ preventScroll: true });
        target.scrollIntoView({ block: "nearest", behavior: "smooth" });
      }
      return;
    }

    try {
      const ok = await onSubmitValidReport({
        categoryCode,
        referenceId: referenceId.trim(),
        description: description.trim(),
      });
      if (ok) {
        setCategoryCode("");
        setReferenceId("");
        setDescription("");
        setValidationAttempted(false);
        setTimeout(() => {
          categoryRef.current?.focus({ preventScroll: true });
        }, 0);
      }
    } catch (err) {
      setServerError(
        err instanceof Error
          ? err.message
          : "Gagal mengirimkan laporan kendala."
      );
    }
  };

  return (
    <section className="rounded-[24px] border border-[#dce8de] bg-white p-6 sm:p-7 shadow-[0_10px_28px_rgba(2,47,58,0.04)] flex flex-col justify-between">
      <div>
        {/* Card Header */}
        <div className="flex items-start gap-3.5 pb-5 border-b border-[#edf3ee] mb-5">
          <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ebf8e6] text-[#009339] shrink-0">
            <MessageSquareText className="w-5 h-5" />
          </span>
          <div>
            <span className="block text-[10.5px] font-extrabold tracking-[0.1em] uppercase text-[#009339] mb-0.5">
              BANTUAN U-LET
            </span>
            <h2 className="font-heading text-[20px] font-extrabold text-[#022f3a]">
              Hubungi Tim U-LET
            </h2>
            <p className="text-[13px] text-[#5c7579] mt-0.5">
              Ceritakan kendalamu agar tim kami dapat memahami hal yang perlu
              dibantu.
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {/* Field 1: Kategori Kendala */}
          <div>
            <label
              htmlFor="helpCategory"
              className={`block text-[13px] font-bold mb-1.5 ${
                showCategoryError ? "text-[#dc2626]" : "text-[#022f3a]"
              }`}
            >
              Kategori kendala
            </label>
            <div ref={dropdownWrapperRef} className="relative">
              <button
                ref={categoryRef}
                id="helpCategory"
                type="button"
                aria-haspopup="listbox"
                aria-expanded={dropdownOpen}
                onClick={() => setDropdownOpen((open) => !open)}
                className={`w-full flex items-center justify-between gap-3 rounded-[14px] border bg-white pl-4 pr-3.5 py-3 text-left text-[13.5px] font-medium focus:outline-none transition-all cursor-pointer ${
                  showCategoryError
                    ? "border-[#dc2626] ring-2 ring-[#dc2626]/15 text-[#dc2626]"
                    : dropdownOpen
                    ? "border-[#009339] ring-2 ring-[#7ed957]/25 text-[#022f3a]"
                    : "border-[#d4e3d7] text-[#022f3a] hover:border-[#7ed957]"
                }`}
              >
                <span
                  className={`truncate ${
                    selectedCategory
                      ? "text-[#022f3a] font-semibold"
                      : "text-[#83989c]"
                  }`}
                >
                  {selectedCategory
                    ? selectedCategory.name
                    : "Pilih kategori kendala"}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#6d8387] shrink-0 transition-transform ${
                    dropdownOpen ? "rotate-180 text-[#009339]" : ""
                  }`}
                />
              </button>

              {dropdownOpen && (
                <div
                  role="listbox"
                  aria-label="Pilih kategori kendala"
                  className="absolute left-0 right-0 top-[calc(100%+6px)] z-40 rounded-[16px] border border-[#dce8de] bg-white shadow-[0_14px_34px_rgba(2,47,58,0.16)] max-h-[260px] overflow-y-auto p-1.5 space-y-1"
                >
                  {effectiveCategories.map((cat) => {
                    const isSelected = cat.code === categoryCode;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          setCategoryCode(cat.code);
                          setDropdownOpen(false);
                          setServerError("");
                        }}
                        className={`w-full flex items-start justify-between gap-2.5 rounded-[10px] px-3 py-2 text-left transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-[#eef9ea] text-[#009339]"
                            : "hover:bg-[#f5faf4] text-[#022f3a]"
                        }`}
                      >
                        <div className="min-w-0">
                          <span className="block text-[13px] font-bold truncate">
                            {cat.name}
                          </span>
                          {cat.description && (
                            <small className="block text-[11px] text-[#6d8387] leading-snug">
                              {cat.description}
                            </small>
                          )}
                        </div>
                        {isSelected && (
                          <Check className="w-4 h-4 text-[#009339] shrink-0 mt-0.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
            {showCategoryError && (
              <span
                role="alert"
                className="block text-[12px] font-semibold text-[#dc2626] mt-1.5"
              >
                Silakan pilih kategori kendala.
              </span>
            )}
          </div>

          {/* Field 2: Reference ID (Opsional) */}
          <div>
            <label
              htmlFor="helpReference"
              className="block text-[13px] font-bold text-[#022f3a] mb-1.5"
            >
              Reference ID (opsional)
            </label>
            <input
              id="helpReference"
              type="text"
              maxLength={40}
              value={referenceId}
              onChange={(e) => {
                setReferenceId(e.target.value);
                setServerError("");
              }}
              placeholder="Contoh: ULET-TRX-001"
              className="w-full rounded-[14px] border border-[#d4e3d7] bg-white px-4 py-3 text-[13.5px] text-[#022f3a] placeholder:text-[#8ea2a6] focus:outline-none focus:border-[#009339] focus:ring-2 focus:ring-[#7ed957]/25 transition-all"
            />
            <span className="block text-[12px] text-[#698084] mt-1.5">
              Tambahkan jika kendala berkaitan dengan transaksi.
            </span>
          </div>

          {/* Field 3: Deskripsi Kendala */}
          <div>
            <label
              htmlFor="helpMessage"
              className={`block text-[13px] font-bold mb-1.5 ${
                showDescriptionError ? "text-[#dc2626]" : "text-[#022f3a]"
              }`}
            >
              Deskripsi kendala
            </label>
            <textarea
              ref={descriptionRef}
              id="helpMessage"
              rows={4}
              maxLength={1000}
              value={description}
              aria-invalid={showDescriptionError}
              onChange={(e) => {
                setDescription(e.target.value);
                setServerError("");
              }}
              placeholder="Jelaskan apa yang terjadi dan langkah yang sudah kamu coba..."
              className={`w-full rounded-[14px] border bg-white px-4 py-3 text-[13.5px] text-[#022f3a] placeholder:text-[#8ea2a6] focus:outline-none transition-all resize-y min-h-[112px] ${
                showDescriptionError
                  ? "border-[#dc2626] ring-2 ring-[#dc2626]/15"
                  : "border-[#d4e3d7] focus:border-[#009339] focus:ring-2 focus:ring-[#7ed957]/25"
              }`}
            />
            <div className="flex items-center justify-between gap-2 mt-1.5 text-[12px]">
              <span className="text-[#698084]">
                Jelaskan kendalamu dengan singkat dan jelas.
              </span>
              <span className="font-semibold text-[#53716a] shrink-0">
                {description.length}/1000
              </span>
            </div>
            {showDescriptionError && (
              <span
                role="alert"
                className="block text-[12px] font-semibold text-[#dc2626] mt-1.5"
              >
                Jelaskan kendala minimal 10 karakter.
              </span>
            )}
          </div>

          {/* Combined Feedback or Server Error */}
          {missingLabels.length > 0 && (
            <p className="text-[12.5px] font-semibold text-[#dc2626]">
              Lengkapi {missingLabels.join(" dan ")} terlebih dahulu.
            </p>
          )}
          {serverError && (
            <p className="text-[12.5px] font-semibold text-[#dc2626]">
              {serverError}
            </p>
          )}

          {/* Submit CTA */}
          <button
            type="submit"
            disabled={isSubmitting}
            aria-disabled={!isReady}
            className={`w-full inline-flex items-center justify-center gap-2 rounded-[14px] font-bold text-[14.5px] py-3.5 px-5 transition-all cursor-pointer ${
              isReady
                ? "bg-[#7ed957] hover:bg-[#6fcb47] text-[#022f3a] shadow-[0_8px_20px_rgba(126,217,87,0.28)]"
                : "bg-[#eaf3e7] hover:bg-[#dff0da] text-[#45685a]"
            }`}
          >
            {isSubmitting ? (
              <UletLoader
                variant="inline"
                size="sm"
                tone="on-primary"
                label="Mengirim laporan..."
              />
            ) : (
              <>
                <span>Kirim laporan demo</span>
                <Send className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
};
