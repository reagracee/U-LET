"use client";

import React, { useState } from "react";
import { AlertCircle, Check, Clock, Info, Package, Smartphone } from "lucide-react";
import {
  formatInternationalPhone,
  formatRupiah,
  isValidLocalPhone,
  normalizeLocalPhone,
} from "@/modules/top up pulsa/utils/phone";
import { PulsaOperatorCode } from "@/modules/top up pulsa/types";
import { DataPackageOperatorItem } from "../types";

interface Step1DataPackageDetailProps {
  phoneInput: string;
  phoneTouched: boolean;
  userSavedPhone: string;
  detectedOperator: DataPackageOperatorItem | null;
  availableOperators?: DataPackageOperatorItem[];
  selectedPackageId: string;
  onPhoneChange: (val: string) => void;
  onPhoneBlur: () => void;
  onUseMyNumber: () => void;
  onSelectManualOperator?: (code: PulsaOperatorCode) => void;
  onSelectPackage: (packageId: string) => void;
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

export const Step1DataPackageDetail: React.FC<Step1DataPackageDetailProps> = ({
  phoneInput,
  phoneTouched,
  userSavedPhone,
  detectedOperator,
  availableOperators = [],
  selectedPackageId,
  onPhoneChange,
  onPhoneBlur,
  onUseMyNumber,
  onSelectManualOperator,
  onSelectPackage,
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

      {/* Section 2: Pilih Paket Data */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-heading font-extrabold text-base text-[#022f3a]">
            Pilih Paket Data
          </h2>
          {detectedOperator && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#eef8e9] border border-[#d4ebc9] text-[11px] font-extrabold text-[#166d3b]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#009339]" />
              <span>{detectedOperator.name}</span>
            </span>
          )}
        </div>

        {!detectedOperator ? (
          <div className="py-10 px-4 rounded-2xl border-2 border-dashed border-[#d9e5dc] bg-[#fafcfa] flex flex-col items-center justify-center gap-2 text-center text-xs font-medium text-[#7c908b]">
            {validPhone ? (
              <>
                <Info className="w-6 h-6 text-[#8d6106]" />
                <span>Pilih operator seluler di atas untuk melihat paket data.</span>
              </>
            ) : (
              <>
                <Package className="w-6 h-6 text-[#789188]" />
                <span>
                  Masukkan nomor telepon untuk melihat paket data yang tersedia.
                </span>
              </>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {detectedOperator.packages.map((pkg) => {
              const selected = selectedPackageId === pkg.id;
              const isCombo = pkg.packageType === "COMBO";

              return (
                <button
                  key={pkg.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSelectPackage(pkg.id)}
                  className={`relative rounded-2xl border p-4 flex flex-col justify-between text-left transition-all duration-150 cursor-pointer active:scale-[0.98] ${
                    selected
                      ? "border-[#54be38] bg-[#f4fbf1] shadow-sm -translate-y-0.5"
                      : "border-[#dce8df] bg-white hover:border-[#8cd475] hover:-translate-y-0.5 hover:shadow-xs"
                  }`}
                >
                  {selected && (
                    <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-[#009339] text-white grid place-items-center">
                      <Check className="w-3 h-3" strokeWidth={3} />
                    </span>
                  )}

                  {/* Top Chip + Package Name */}
                  <div className="pr-6 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold tracking-wide uppercase ${
                          isCombo
                            ? "bg-[#e8f1fb] text-[#225d9f]"
                            : "bg-[#eaf7e7] text-[#17733e]"
                        }`}
                      >
                        {pkg.packageType}
                      </span>
                      <span className="text-xs font-extrabold text-[#022f3a]">
                        {pkg.name}
                      </span>
                    </div>

                    {/* Prominent Quota */}
                    <div className="font-heading font-extrabold text-xl text-[#022f3a] pt-0.5">
                      {pkg.quota}
                    </div>

                    {/* Package Detail */}
                    <p className="text-xs text-[#69807c] leading-snug">
                      {pkg.detail}
                    </p>
                  </div>

                  {/* Bottom Validity + Price */}
                  <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-[#ecf2ed]">
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#6b827d]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{pkg.validityDays} hari</span>
                    </span>
                    <b className="font-heading font-extrabold text-sm text-[#106635]">
                      {formatRupiah(pkg.totalPayment)}
                    </b>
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
