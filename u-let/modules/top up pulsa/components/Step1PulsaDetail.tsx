"use client";

import React, { useState } from "react";
import { AlertCircle, Check, Smartphone } from "lucide-react";
import { PulsaOperatorCode, PulsaOperatorItem } from "../types";
import {
  formatInternationalPhone,
  formatRupiah,
  isValidLocalPhone,
  normalizeLocalPhone,
} from "../utils/phone";

interface Step1PulsaDetailProps {
  phoneInput: string;
  phoneTouched: boolean;
  userSavedPhone: string;
  detectedOperator: PulsaOperatorItem | null;
  availableOperators?: PulsaOperatorItem[];
  selectedProductId: string;
  onPhoneChange: (val: string) => void;
  onPhoneBlur: () => void;
  onUseMyNumber: () => void;
  onSelectManualOperator?: (code: PulsaOperatorCode) => void;
  onSelectProduct: (productId: string) => void;
}

const OPERATOR_STYLE: Record<
  string,
  { short: string; color: string; bg: string }
> = {
  TELKOMSEL: { short: "TSEL", color: "#e5283f", bg: "#fff0f1" },
  XL: { short: "XL", color: "#1769c2", bg: "#edf5ff" },
  AXIS: { short: "AXIS", color: "#6b2ca1", bg: "#f5effa" },
  INDOSAT: { short: "IM3", color: "#d39b00", bg: "#fff8df" },
  TRI: { short: "3", color: "#e64f35", bg: "#fff0e9" },
  SMARTFREN: { short: "SF", color: "#c82442", bg: "#fff0f2" },
};

export const Step1PulsaDetail: React.FC<Step1PulsaDetailProps> = ({
  phoneInput,
  phoneTouched,
  userSavedPhone,
  detectedOperator,
  availableOperators = [],
  selectedProductId,
  onPhoneChange,
  onPhoneBlur,
  onUseMyNumber,
  onSelectManualOperator,
  onSelectProduct,
}) => {
  const [logoFailed, setLogoFailed] = useState<Record<string, boolean>>({});
  const normalized = normalizeLocalPhone(phoneInput);
  const validPhone = isValidLocalPhone(phoneInput);

  const renderOperatorStatus = () => {
    if (detectedOperator) {
      const style = OPERATOR_STYLE[detectedOperator.code] || {
        short: detectedOperator.name.slice(0, 3).toUpperCase(),
        color: "#009339",
        bg: "#eef8e9",
      };
      const showFallback =
        !detectedOperator.logoUrl || logoFailed[detectedOperator.code];

      return (
        <div className="flex items-center gap-3 p-3 rounded-xl border border-[#cde8c3] bg-[#f4fbf1]">
          <span
            className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 overflow-hidden border border-black/5"
            style={{ backgroundColor: style.bg, color: style.color }}
          >
            {!showFallback ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={detectedOperator.logoUrl!}
                alt={`Logo ${detectedOperator.name}`}
                className="w-7 h-7 object-contain"
                onError={() =>
                  setLogoFailed((prev) => ({
                    ...prev,
                    [detectedOperator.code]: true,
                  }))
                }
              />
            ) : (
              <span className="font-heading font-extrabold text-xs">
                {style.short}
              </span>
            )}
          </span>
          <div className="flex-1 min-w-0">
            <b className="block text-sm font-extrabold text-[#022f3a]">
              {detectedOperator.name}
            </b>
            <small className="block text-xs text-[#2a7144]">
              Operator terdeteksi
            </small>
          </div>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#e4f5df] text-[#17703b] text-[11px] font-bold shrink-0">
            <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span>Terverifikasi</span>
          </span>
        </div>
      );
    }

    if (validPhone && availableOperators.length > 0 && onSelectManualOperator) {
      return (
        <div className="p-3.5 rounded-xl border border-[#e6d7ab] bg-[#fffaf0] space-y-2.5">
          <div className="flex items-start gap-2.5">
            <span className="w-8 h-8 rounded-lg bg-[#faecc3] text-[#8d6106] grid place-items-center shrink-0">
              <AlertCircle className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <b className="block text-xs font-extrabold text-[#6b4802]">
                Prefix nomor belum terdeteksi otomatis
              </b>
              <small className="block text-[11px] text-[#886622]">
                Pilih operator seluler untuk nomor ini agar dapat melanjutkan.
              </small>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {availableOperators.map((op) => (
              <button
                key={op.code}
                type="button"
                onClick={() => onSelectManualOperator(op.code)}
                className="px-3 py-1.5 rounded-lg border border-[#dce8df] bg-white hover:border-[#009339] hover:bg-[#f2faf0] text-xs font-bold text-[#022f3a] transition-colors cursor-pointer"
              >
                {op.name}
              </button>
            ))}
          </div>
        </div>
      );
    }

    if (validPhone) {
      return (
        <div className="flex items-center gap-3 p-3 rounded-xl border border-[#f5d3d0] bg-[#fff5f4]">
          <span className="w-10 h-10 rounded-xl bg-[#ffe6e4] text-[#b84742] grid place-items-center shrink-0">
            <AlertCircle className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <b className="block text-xs font-extrabold text-[#9b342f]">
              Operator tidak didukung
            </b>
            <small className="block text-[11px] text-[#8f4c48]">
              Nomor ini belum dapat dikenali
            </small>
          </div>
        </div>
      );
    }

    if (phoneTouched && normalized.length >= 7) {
      return (
        <div className="flex items-center gap-3 p-3 rounded-xl border border-[#f5d3d0] bg-[#fff5f4]">
          <span className="w-10 h-10 rounded-xl bg-[#ffe6e4] text-[#b84742] grid place-items-center shrink-0">
            <AlertCircle className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <b className="block text-xs font-extrabold text-[#9b342f]">
              Nomor belum valid
            </b>
            <small className="block text-[11px] text-[#8f4c48]">
              Periksa kembali nomor telepon
            </small>
          </div>
        </div>
      );
    }

    return (
      <div className="flex items-center gap-3 p-3 rounded-xl border border-[#e3ece5] bg-[#f7faf7]">
        <span className="w-10 h-10 rounded-xl bg-[#eaf1ec] text-[#59756d] grid place-items-center shrink-0">
          <svg
            className="w-5 h-5"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <rect x="5" y="3" width="14" height="18" rx="2" />
            <path d="M9 7h6v10H9zM9 10h6M9 14h6" />
          </svg>
        </span>
        <div className="min-w-0">
          <b className="block text-xs font-extrabold text-[#2e4f54]">
            Operator akan terdeteksi otomatis
          </b>
          <small className="block text-[11px] text-[#6e847e]">
            Masukkan nomor telepon tujuan
          </small>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5 animate-fadeIn">
      {/* Section 1: Nomor Telepon Tujuan */}
      <section className="space-y-2.5">
        <h2 className="font-heading font-extrabold text-base text-[#022f3a]">
          Nomor Telepon Tujuan
        </h2>

        <div className="p-4 rounded-2xl border border-[#dce8df] bg-white shadow-2xs space-y-3">
          <div className="space-y-1.5">
            <label
              htmlFor="targetPhone"
              className="block text-xs font-bold text-[#022f3a]"
            >
              Nomor Telepon
            </label>
            <div className="flex items-center gap-2 px-3 py-2 rounded-xl border border-[#d4e3d8] bg-white focus-within:border-[#7ed957] focus-within:ring-2 focus-within:ring-[#7ed957]/20">
              <Smartphone className="w-4 h-4 text-[#6c847d] shrink-0" />
              <input
                id="targetPhone"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                maxLength={24}
                value={phoneInput}
                onChange={(e) => onPhoneChange(e.target.value)}
                onBlur={onPhoneBlur}
                placeholder="+62 812 xxxx xxxx"
                className="flex-1 min-w-0 py-1 text-sm font-bold text-[#022f3a] placeholder:font-normal placeholder:text-[#98a9a4] focus:outline-none"
              />
              <button
                type="button"
                onClick={onUseMyNumber}
                title={
                  userSavedPhone
                    ? `Gunakan ${formatInternationalPhone(userSavedPhone)}`
                    : "Gunakan nomor akun U-LET"
                }
                className="px-3 py-1.5 rounded-lg bg-[#eef8e9] hover:bg-[#dff3d6] border border-[#d6ecd0] text-[#18703b] text-xs font-extrabold shrink-0 transition-colors cursor-pointer"
              >
                Nomor Saya
              </button>
            </div>
          </div>

          {renderOperatorStatus()}
        </div>
      </section>

      {/* Section 2: Pilih Nominal Pulsa */}
      <section className="space-y-2.5">
        <h2 className="font-heading font-extrabold text-base text-[#022f3a]">
          Pilih Nominal Pulsa
        </h2>

        {!detectedOperator ? (
          <div className="py-10 px-4 rounded-2xl border-2 border-dashed border-[#d9e5dc] bg-[#fafcfa] text-center text-xs font-medium text-[#7c908b]">
            {validPhone
              ? "Pilih operator seluler di atas untuk melihat nominal pulsa."
              : "Masukkan nomor telepon untuk melihat nominal pulsa."}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {detectedOperator.products.map((product) => {
              const selected = selectedProductId === product.id;
              return (
                <button
                  key={product.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectProduct(product.id)}
                  className={`group relative overflow-hidden rounded-2xl border p-3.5 min-h-[104px] flex flex-col justify-between text-left transition-all duration-150 cursor-pointer active:scale-[0.98] ${
                    selected
                      ? "border-[#54be38] bg-[#f4fbf1] shadow-sm -translate-y-0.5"
                      : "border-[#dce8df] bg-white hover:border-[#8cd475] hover:-translate-y-0.5 hover:shadow-xs"
                  }`}
                >
                  {/* Decorative clipped soft green corner shape behind bottom-right price */}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute -right-4 -bottom-4 w-28 h-14 rounded-tl-3xl transition-colors ${
                      selected
                        ? "bg-[#dff4d8]"
                        : "bg-[#eff8ec] group-hover:bg-[#e7f5e3]"
                    }`}
                  />

                  {/* Small check indicator top-right when selected */}
                  {selected && (
                    <span className="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-[#009339] text-white grid place-items-center z-10">
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </span>
                  )}

                  {/* Nominal + Validity (top-left) */}
                  <div className="relative z-10 pr-5">
                    <span className="block font-heading font-extrabold text-[15px] text-[#022f3a]">
                      {formatRupiah(product.nominal)}
                    </span>
                    <span className="block text-[11px] text-[#6d827d] mt-0.5 font-medium">
                      Masa berlaku {product.masaBerlakuHari} hari
                    </span>
                  </div>

                  {/* Final Price (bottom-right) */}
                  <div className="relative z-10 flex justify-end mt-3">
                    <span className="font-heading font-extrabold text-[13px] text-[#116133]">
                      {formatRupiah(product.hargaAkhir)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
