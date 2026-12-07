"use client";

import React from "react";
import { Check, Gamepad2, Info } from "lucide-react";
import { GameCatalogItem } from "../types";
import {
  formatRupiah,
  sanitizeFieldValue,
  validateGameAccountField,
} from "../utils/game-validators";
import { GameArtThumb } from "./GameArtThumb";

interface Step2GameDetailProps {
  game: GameCatalogItem;
  accountValues: Record<string, string>;
  touchedFields: Record<string, boolean>;
  selectedProductId: string;
  onChangeGame: () => void;
  onFieldChange: (key: string, value: string) => void;
  onFieldBlur: (key: string) => void;
  onSelectProduct: (productId: string) => void;
}

export const Step2GameDetail: React.FC<Step2GameDetailProps> = ({
  game,
  accountValues,
  touchedFields,
  selectedProductId,
  onChangeGame,
  onFieldChange,
  onFieldBlur,
  onSelectProduct,
}) => {
  return (
    <div className="space-y-5">
      {/* 1. Ringkasan Game Terpilih */}
      <div className="flex items-center gap-3.5 p-3 rounded-2xl border border-[#e0eae2] bg-gradient-to-br from-[#fbfefb] to-[#f3f9f1]">
        <GameArtThumb
          code={game.code}
          monogram={game.monogram}
          variant="thumb"
        />
        <div className="min-w-0 flex-1">
          <strong className="block text-sm font-heading font-extrabold text-[#123d43] truncate">
            {game.name}
          </strong>
          <small className="block text-[11px] text-[#6d857c] mt-0.5">
            {game.genre} · {game.products.length} produk tersedia
          </small>
        </div>
        <button
          type="button"
          onClick={onChangeGame}
          className="px-3 py-2 rounded-xl border border-[#d6e5d7] bg-white text-[#337747] text-[11px] font-bold whitespace-nowrap transition hover:bg-[#eff8eb] hover:border-[#b9dcb0]"
        >
          Ganti Game
        </button>
      </div>

      {/* 2. Informasi Akun Game */}
      <section className="rounded-2xl border border-[#e0eae2] bg-[#fbfefb] p-4 sm:p-5">
        <div className="flex items-center gap-2.5 mb-4">
          <div className="w-9 h-9 rounded-xl bg-[#edf8e9] text-[#2e8b4c] flex items-center justify-center shrink-0">
            <Gamepad2 className="w-4.5 h-4.5" strokeWidth={1.9} />
          </div>
          <div>
            <h3 className="text-sm font-heading font-extrabold text-[#123d43]">
              Informasi Akun Game
            </h3>
            <p className="text-[11px] text-[#778b83]">
              Masukkan detail akun tujuan top up.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {game.accountFields.map((field) => {
            const val = accountValues[field.key] ?? "";
            const touched = Boolean(touchedFields[field.key]);
            const errorMsg = touched
              ? validateGameAccountField(game.code, field, val)
              : null;
            const spanFull = field.fullWidth || game.accountFields.length === 1;

            return (
              <div
                key={field.id}
                className={spanFull ? "md:col-span-2" : undefined}
              >
                <label
                  htmlFor={`game-field-${game.code}-${field.key}`}
                  className="block text-xs font-bold text-[#34585a] mb-1.5"
                >
                  {field.label}
                </label>

                {field.inputType === "SELECT" ? (
                  <select
                    id={`game-field-${game.code}-${field.key}`}
                    value={val}
                    onChange={(e) => {
                      onFieldChange(field.key, e.target.value);
                      onFieldBlur(field.key);
                    }}
                    onBlur={() => onFieldBlur(field.key)}
                    className={`w-full h-11 px-3 rounded-xl border bg-white text-xs text-[#183f44] outline-none transition ${
                      errorMsg
                        ? "border-[#e58e8e] bg-[#fffafa]"
                        : "border-[#dce7df] focus:border-[#7fca6c] focus:ring-3 focus:ring-[#7ed957]/15"
                    }`}
                  >
                    <option value="">{field.placeholder}</option>
                    {field.options.map((opt) => (
                      <option key={opt.id} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    id={`game-field-${game.code}-${field.key}`}
                    type="text"
                    inputMode={
                      field.inputType === "NUMERIC" ? "numeric" : "text"
                    }
                    value={val}
                    maxLength={field.maxLength ?? undefined}
                    onChange={(e) =>
                      onFieldChange(
                        field.key,
                        sanitizeFieldValue(e.target.value, field.inputType)
                      )
                    }
                    onBlur={() => onFieldBlur(field.key)}
                    placeholder={field.placeholder}
                    className={`w-full h-11 px-3 rounded-xl border bg-white text-xs text-[#183f44] placeholder:text-[#a0aea8] outline-none transition ${
                      errorMsg
                        ? "border-[#e58e8e] bg-[#fffafa]"
                        : "border-[#dce7df] focus:border-[#7fca6c] focus:ring-3 focus:ring-[#7ed957]/15"
                    }`}
                  />
                )}

                {errorMsg ? (
                  <p className="text-[11px] font-medium text-[#d14a4a] mt-1.5">
                    {errorMsg}
                  </p>
                ) : (
                  <p className="text-[10px] text-[#7c9088] mt-1.5">
                    {field.helperText}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-3.5 flex items-start gap-2 px-3 py-2.5 rounded-xl bg-[#f0f7f2] text-[#5e7c73] text-[11px] leading-relaxed">
          <Info className="w-4 h-4 text-[#438e59] shrink-0 mt-0.5" />
          <span>
            Pastikan informasi akun sudah benar. Format akan diperiksa sebelum
            transaksi dilanjutkan.
          </span>
        </div>
      </section>

      {/* 3. Pilih Produk Top Up */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-base font-heading font-extrabold text-[#022f3a]">
            Pilih Produk Top Up
          </h3>
          <span className="px-2.5 py-1 rounded-full bg-[#eef7eb] text-[#357a49] text-[10px] font-bold">
            Biaya Admin Rp0
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {game.products.map((product) => {
            const isSelected = selectedProductId === product.id;

            return (
              <button
                key={product.id}
                type="button"
                onClick={() => onSelectProduct(product.id)}
                className={`relative min-w-0 min-h-[96px] p-3.5 rounded-2xl border text-left flex flex-col justify-between gap-3 transition-all ${
                  isSelected
                    ? "border-[#7fc96c] bg-[#f5fbf1] ring-1 ring-[#b9e0ad]"
                    : "border-[#e0e9e2] bg-white hover:border-[#aad8a0] hover:-translate-y-0.5 hover:shadow-[0_8px_17px_rgba(2,47,58,0.07)]"
                }`}
              >
                {isSelected && (
                  <span
                    aria-label="Dipilih"
                    className="absolute top-2.5 right-2.5 w-4.5 h-4.5 rounded-full bg-[#15934c] text-white flex items-center justify-center"
                  >
                    <Check className="w-3 h-3" strokeWidth={3} />
                  </span>
                )}

                <div className="pr-5">
                  <strong className="block text-[13px] font-heading font-extrabold text-[#143f44] leading-snug break-words">
                    {product.name}
                  </strong>
                  <span className="block text-[10px] text-[#7a8f86] mt-1 leading-snug">
                    {product.detail}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-heading font-extrabold text-[#138045]">
                    {formatRupiah(product.hargaAkhir)}
                  </span>
                  {product.badgeLabel && (
                    <span className="px-2 py-1 rounded-full bg-[#edf8e8] text-[#457b37] text-[9px] font-extrabold whitespace-nowrap">
                      {product.badgeLabel}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
