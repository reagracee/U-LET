"use client";

import React from "react";
import { Info } from "lucide-react";
import { PdamProvinceOption } from "../types";

interface Step2PdamCustomerProps {
  selectedProvince: PdamProvinceOption;
  customerId: string;
  registeredPhoneFormatted: string;
  isChecking: boolean;
  lookupError: string;
  onChangeRegion: () => void;
  onChangeCustomerId: (val: string) => void;
}

export const Step2PdamCustomer: React.FC<Step2PdamCustomerProps> = ({
  selectedProvince,
  customerId,
  registeredPhoneFormatted,
  isChecking,
  lookupError,
  onChangeRegion,
  onChangeCustomerId,
}) => {
  const remainingDigits = Math.max(0, 10 - customerId.length);

  return (
    <div className="space-y-4 animate-fadeIn">
      {/* Bar Wilayah PDAM */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-2xl border border-[#dce8de] bg-[#f7fbf5]">
        <div className="min-w-0">
          <span className="block text-[11px] font-bold text-[#61787d]">
            Wilayah PDAM
          </span>
          <b className="block text-sm font-extrabold text-[#022f3a] truncate mt-0.5">
            {selectedProvince.provinceName}
          </b>
        </div>
        <button
          type="button"
          onClick={onChangeRegion}
          className="px-3.5 py-1.5 rounded-xl border border-[#cde3c7] bg-white hover:bg-[#eef8ea] text-xs font-extrabold text-[#17683f] transition-colors cursor-pointer shrink-0"
        >
          Ubah
        </button>
      </div>

      <h2 className="font-heading font-extrabold text-[19px] sm:text-[21px] text-[#022f3a]">
        Informasi Pelanggan
      </h2>

      {/* Card Form ID Pelanggan */}
      <div className="p-4 sm:p-5 rounded-2xl border border-[#dce8df] bg-white shadow-xs space-y-2">
        <label
          htmlFor="pdamCustomerId"
          className="block text-xs font-bold text-[#022f3a]"
        >
          ID Pelanggan
        </label>
        <input
          id="pdamCustomerId"
          type="tel"
          inputMode="numeric"
          maxLength={10}
          autoComplete="off"
          value={customerId}
          onChange={(e) =>
            onChangeCustomerId(e.target.value.replace(/\D/g, "").slice(0, 10))
          }
          placeholder="Masukkan 10 digit ID Pelanggan"
          className="w-full h-12 px-3.5 rounded-xl border border-[#d8e5dd] bg-white text-sm font-bold text-[#022f3a] placeholder:font-normal placeholder:text-[#a1b0aa] focus:outline-none focus:border-[#75c85c] focus:ring-3 focus:ring-[#7ed957]/20 transition-all"
        />

        {/* Feedback Validasi tepat di bawah input sesuai WF 19 */}
        {isChecking ? (
          <p className="text-xs font-semibold text-[#1c7244] pt-0.5">
            Memeriksa ID Pelanggan...
          </p>
        ) : lookupError ? (
          <p className="text-xs font-semibold text-[#c44540] pt-0.5">
            {lookupError}
          </p>
        ) : customerId.length > 0 && customerId.length < 10 ? (
          <p className="text-xs text-[#698085] pt-0.5">
            Masukkan {remainingDigits} angka lagi.
          </p>
        ) : null}
      </div>

      {/* Card Informasi ID Pelanggan Terpisah */}
      <div className="p-4 rounded-2xl border border-[#d7e8d4] bg-[#f4faf1] flex items-start gap-3">
        <span className="w-8 h-8 rounded-xl bg-[#e3f3dc] text-[#17703b] grid place-items-center shrink-0 mt-0.5">
          <Info className="w-4 h-4" />
        </span>
        <div className="flex-1 min-w-0 space-y-1">
          <strong className="block text-xs font-extrabold text-[#022f3a]">
            ID Pelanggan mengikuti nomor HP terdaftar
          </strong>
          <p className="text-[11px] text-[#5c7478] leading-relaxed">
            Gunakan 10 angka terakhir dari nomor telepon akun U-LET kamu.
          </p>
          <div className="pt-1.5 flex items-center justify-between gap-2 text-xs border-t border-[#deecd9] mt-2">
            <span className="text-[#61787d] font-medium">Nomor HP terdaftar</span>
            <b className="font-extrabold text-[#022f3a]">{registeredPhoneFormatted}</b>
          </div>
        </div>
      </div>
    </div>
  );
};
