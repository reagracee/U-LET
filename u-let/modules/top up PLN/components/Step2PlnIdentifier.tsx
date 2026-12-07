"use client";

import React from "react";
import { PlnNontaglisExample, PlnServiceType } from "../types";
import {
  sanitizeNumericInput,
  sanitizeRegistrationInput,
} from "../utils/pln-helpers";

interface Step2PlnIdentifierProps {
  serviceType: PlnServiceType;
  identifier: string;
  errorMessage: string | null;
  isChecking: boolean;
  isMatched: boolean;
  nontaglisExamples: PlnNontaglisExample[];
  onIdentifierChange: (next: string) => void;
}

export const Step2PlnIdentifier: React.FC<Step2PlnIdentifierProps> = ({
  serviceType,
  identifier,
  errorMessage,
  isChecking,
  isMatched,
  nontaglisExamples,
  onIdentifierChange,
}) => {
  const isToken = serviceType === "TOKEN";
  const isPostpaid = serviceType === "POSTPAID";
  const isNonTaglis = serviceType === "NON_TAGLIS";

  const fieldLabel = isToken
    ? "IDPEL atau Nomor Meter"
    : isPostpaid
    ? "IDPEL"
    : "Nomor Registrasi";

  const placeholder = isToken
    ? "IDPEL 12 digit atau Nomor Meter 11 digit"
    : isPostpaid
    ? "Masukkan 12 digit IDPEL"
    : "Masukkan nomor registrasi";

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-heading font-extrabold text-[#022f3a]">
        Informasi Pelanggan
      </h2>

      {/* Card Input Tunggal (tanpa Preview Data Pelanggan per WF 18 Step 2A/2B/2C) */}
      <section className="p-5 rounded-2xl border border-[#e2ebe4] bg-gradient-to-br from-white to-[#fcfefb] shadow-[0_8px_22px_rgba(2,47,58,0.045)]">
        <div className="space-y-2">
          <label
            htmlFor="pln-identifier-input"
            className="block text-xs font-bold text-[#345a55]"
          >
            {fieldLabel}
          </label>

          <input
            id="pln-identifier-input"
            type="text"
            inputMode={isNonTaglis ? "text" : "numeric"}
            pattern={isNonTaglis ? undefined : "[0-9]*"}
            autoComplete="off"
            maxLength={isNonTaglis ? 32 : 12}
            value={identifier}
            onChange={(e) =>
              onIdentifierChange(
                isNonTaglis
                  ? sanitizeRegistrationInput(e.target.value, 32)
                  : sanitizeNumericInput(e.target.value, 12)
              )
            }
            placeholder={placeholder}
            className={`w-full h-12 px-4 rounded-xl border bg-white text-sm font-medium text-[#173e44] placeholder:text-[#a1b0aa] placeholder:font-normal outline-none transition ${
              errorMessage
                ? "border-[#e58e8e] bg-[#fffafa]"
                : isMatched
                ? "border-[#7ed957] ring-2 ring-[#7ed957]/15"
                : "border-[#dbe8df] hover:border-[#bdd9bf] focus:border-[#83ca70] focus:ring-3 focus:ring-[#7ed957]/15"
            }`}
          />

          {errorMessage ? (
            <p className="text-xs font-medium text-[#d34c4c]" role="alert">
              {errorMessage}
            </p>
          ) : isChecking ? (
            <p className="text-[11px] text-[#527d69]">
              Memeriksa data pelanggan PLN...
            </p>
          ) : (
            <p className="text-[11px] text-[#7a8f86]">
              {isToken
                ? "Masukkan 12 digit IDPEL atau 11 digit Nomor Meter."
                : isPostpaid
                ? "Masukkan tepat 12 digit IDPEL untuk mengecek tagihan bulanan."
                : "Gunakan huruf, angka, dan tanda hubung (-), maksimal 32 karakter."}
            </p>
          )}
        </div>
      </section>

      {/* Card Contoh Nomor Registrasi terpisah khusus Step 2C Non-Taglis (WF 18) */}
      {isNonTaglis && nontaglisExamples.length > 0 && (
        <section className="p-4 rounded-2xl border border-[#e3ece5] bg-[#f8fbf7]">
          <h3 className="text-xs font-heading font-extrabold text-[#496b5a] mb-3">
            Contoh Nomor Registrasi
          </h3>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-2">
            {nontaglisExamples.map((ex) => (
              <li
                key={ex.registrationNumber}
                className="border-b border-[#e8f0e9] pb-1.5"
              >
                <button
                  type="button"
                  onClick={() => onIdentifierChange(ex.registrationNumber)}
                  className="w-full flex items-center justify-between gap-2 text-left group py-0.5"
                >
                  <span className="text-[11px] font-medium text-[#526d62] group-hover:text-[#009339] transition">
                    {ex.label}
                  </span>
                  <code className="text-[11px] font-mono font-bold text-[#1c6242] group-hover:underline">
                    {ex.registrationNumber}
                  </code>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
};
