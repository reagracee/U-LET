"use client";

import React from "react";
import { DonasiProgramItem } from "../types";
import { DONATION_PRESETS, formatDonasiNumber } from "../utils/donasi-helpers";
import { ProgramArtSvg } from "./ProgramArtSvg";

interface Step3DonasiAmountProps {
  program: DonasiProgramItem;
  amountStr: string;
  onAmountChange: (cleanNumericStr: string) => void;
}

export const Step3DonasiAmount: React.FC<Step3DonasiAmountProps> = ({
  program,
  amountStr,
  onAmountChange,
}) => {
  const numericAmount = Number(amountStr || 0);
  const isInvalid =
    amountStr !== "" &&
    (!Number.isSafeInteger(numericAmount) || numericAmount <= 0);

  const handleCustomInput = (rawValue: string) => {
    const clean = rawValue.replace(/\D/g, "").slice(0, 16);
    onAmountChange(clean ? String(Number(clean)) : "");
  };

  return (
    <div className="max-w-[900px] mx-auto animate-fadeIn">
      <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-6 items-start">
        {/* Panel Kiri: Preset + Custom Input */}
        <section className="rounded-[20px] border border-[#dce8de] bg-white p-5 sm:p-6 shadow-[0_6px_20px_rgba(2,47,58,0.03)]">
          <h2 className="font-heading text-[20px] font-bold text-[#022f3a] mb-4">
            Isi Nominal Donasi
          </h2>

          <div className="grid grid-cols-3 gap-2.5 mb-5">
            {DONATION_PRESETS.map((preset) => {
              const active = numericAmount === preset;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => onAmountChange(String(preset))}
                  className={`rounded-[12px] border py-3 px-2 text-[14px] font-bold transition-all cursor-pointer ${
                    active
                      ? "border-[#009339] bg-[#eef9e7] text-[#009339] shadow-[0_4px_12px_rgba(0,147,57,0.12)]"
                      : "border-[#d8e6da] bg-white text-[#022f3a] hover:border-[#7ed957] hover:bg-[#f7fcf6]"
                  }`}
                >
                  {formatDonasiNumber(preset)}
                </button>
              );
            })}
          </div>

          <label
            htmlFor="donationAmountInput"
            className="block text-[13px] font-semibold text-[#022f3a] mb-2"
          >
            Atau masukkan nominal sendiri
          </label>

          <div
            className={`flex items-center rounded-[14px] border bg-white px-4 py-3 transition-all ${
              isInvalid
                ? "border-[#dc2626] ring-2 ring-[#dc2626]/15"
                : "border-[#d4e4d7] focus-within:border-[#009339] focus-within:ring-2 focus-within:ring-[#7ed957]/25"
            }`}
          >
            <span className="text-[15px] font-bold text-[#53716b] mr-2 select-none">
              Rp
            </span>
            <input
              id="donationAmountInput"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="Masukkan nominal"
              aria-label="Nominal donasi"
              value={amountStr ? formatDonasiNumber(numericAmount) : ""}
              onChange={(e) => handleCustomInput(e.target.value)}
              className="w-full bg-transparent text-[16px] font-bold text-[#022f3a] placeholder:font-normal placeholder:text-[#8fa3a7] focus:outline-none"
            />
          </div>

          <p className="text-[12px] text-[#6a8185] mt-2">
            Masukkan nominal donasi dalam rupiah.
          </p>
          {isInvalid && (
            <p className="text-[12.5px] font-semibold text-[#dc2626] mt-1.5">
              Nominal donasi tidak valid
            </p>
          )}
        </section>

        {/* Panel Kanan: Preview Program Terpilih */}
        <aside className="rounded-[20px] border border-[#dce8de] bg-[#f9fcf8] overflow-hidden shadow-[0_6px_20px_rgba(2,47,58,0.03)]">
          <div className="aspect-video w-full overflow-hidden bg-[#edf6ea]">
            <ProgramArtSvg
              slug={program.slug}
              programName={program.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="p-5">
            <div className="text-[11px] font-extrabold tracking-[0.08em] text-[#009339] uppercase mb-1">
              Tujuan donasi terpilih
            </div>
            <h3 className="font-heading text-[18px] font-bold text-[#022f3a] mb-2">
              {program.name}
            </h3>
            <p className="text-[13px] leading-relaxed text-[#5c7579] mb-4">
              {program.description}
            </p>

            <div className="grid grid-cols-2 gap-3 border-t border-[#e2ede3] pt-3.5 text-[12px]">
              <div>
                <small className="block text-[#6b8286]">
                  Mitra penghijauan
                </small>
                <b className="text-[#022f3a] font-semibold">
                  {program.partnerName}
                </b>
              </div>
              <div>
                <small className="block text-[#6b8286]">Lokasi program</small>
                <b className="text-[#022f3a] font-semibold">
                  {program.location}
                </b>
              </div>
              <div>
                <small className="block text-[#6b8286]">Fokus program</small>
                <b className="text-[#022f3a] font-semibold">{program.focus}</b>
              </div>
              <div>
                <small className="block text-[#6b8286]">
                  Jenis kontribusi
                </small>
                <b className="text-[#022f3a] font-semibold">
                  {program.community}
                </b>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
