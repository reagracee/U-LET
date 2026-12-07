"use client";

import React from "react";
import {
  GameAccountDetailEntry,
  GameCatalogItem,
  GameFundingSource,
  GameProductItem,
} from "../types";
import { formatRupiah, formatWibDateTime } from "../utils/game-validators";

interface Step4GameReviewProps {
  game: GameCatalogItem;
  product: GameProductItem;
  accountDetails: GameAccountDetailEntry[];
  source: GameFundingSource;
  timestamp: Date;
}

export const Step4GameReview: React.FC<Step4GameReviewProps> = ({
  game,
  product,
  accountDetails,
  source,
  timestamp,
}) => {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-heading font-extrabold text-center text-[#022f3a]">
        Periksa kembali detail transaksi
      </h2>

      {/* Total Highlight */}
      <div className="rounded-2xl bg-[#eaf6e5] px-5 py-4 text-center">
        <span className="block text-xs font-semibold text-[#42705a]">
          Total Pembayaran
        </span>
        <strong className="block text-3xl sm:text-4xl font-heading font-extrabold text-[#009339] mt-1 tracking-tight">
          {formatRupiah(product.hargaAkhir)}
        </strong>
      </div>

      {/* Waktu Transaksi WIB */}
      <p className="text-center text-[11px] text-[#7a8f86]">
        {formatWibDateTime(timestamp)}
      </p>

      {/* Kartu Detail Transaksi — 10 Baris Wajib sesuai WF 17 */}
      <section className="rounded-2xl border border-[#e0eae2] bg-white p-5 shadow-[0_5px_14px_rgba(2,47,58,0.035)] overflow-hidden">
        <h3 className="text-sm font-heading font-extrabold text-[#143f44] mb-2">
          Detail Transaksi
        </h3>

        <div className="divide-y divide-[#eef3ef] text-xs">
          {/* 1. Jenis Transaksi */}
          <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
            <span className="text-[#71867e]">Jenis Transaksi</span>
            <b className="text-right font-semibold text-[#173f44]">
              Top Up Game
            </b>
          </div>

          {/* 2. Game */}
          <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
            <span className="text-[#71867e]">Game</span>
            <b className="text-right font-semibold text-[#173f44]">
              {game.name}
            </b>
          </div>

          {/* 3. Detail akun */}
          <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5 items-start">
            <span className="text-[#71867e]">Detail akun</span>
            <div className="flex flex-col gap-1 text-right font-semibold text-[#173f44] break-words">
              {accountDetails.map((entry) => (
                <span key={entry.key}>
                  {entry.label}: {entry.value}
                </span>
              ))}
            </div>
          </div>

          {/* 4. Kategori Transaksi */}
          <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
            <span className="text-[#71867e]">Kategori Transaksi</span>
            <b className="text-right font-semibold text-[#173f44]">
              Gaya Hidup &amp; Hiburan
            </b>
          </div>

          {/* 5. Produk */}
          <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
            <span className="text-[#71867e]">Produk</span>
            <b className="text-right font-semibold text-[#173f44] break-words">
              {product.name}
            </b>
          </div>

          {/* 6. Rincian Produk */}
          <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
            <span className="text-[#71867e]">Rincian Produk</span>
            <b className="text-right font-semibold text-[#173f44] break-words">
              {product.detail}
            </b>
          </div>

          {/* 7. Harga Produk */}
          <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
            <span className="text-[#71867e]">Harga Produk</span>
            <b className="text-right font-semibold text-[#173f44]">
              {formatRupiah(product.hargaJual)}
            </b>
          </div>

          {/* 8. Biaya Admin */}
          <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
            <span className="text-[#71867e]">Biaya Admin</span>
            <b className="text-right font-semibold text-[#173f44]">
              {formatRupiah(product.biayaAdmin)}
            </b>
          </div>
        </div>

        {/* 9. Total Pembayaran (Full-Width Highlight Soft Green sesuai WF 17) */}
        <div className="mt-1 -mx-5 px-5 py-3.5 bg-[#edf8e8] flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-[#316f43]">
            Total Pembayaran
          </span>
          <b className="text-[15px] font-heading font-extrabold text-[#00873a]">
            {formatRupiah(product.hargaAkhir)}
          </b>
        </div>

        {/* 10. Sumber Dana (Dipisahkan jelas di bawah baris Total Pembayaran) */}
        <div className="pt-3.5 mt-3.5 border-t border-[#eef3ef] flex items-center justify-between gap-3 text-xs">
          <span className="text-[#71867e]">Sumber Dana</span>
          <b className="text-right font-semibold text-[#173f44]">
            {source.name} ({source.account})
          </b>
        </div>
      </section>
    </div>
  );
};
