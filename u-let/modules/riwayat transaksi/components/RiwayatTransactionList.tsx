"use client";

import React from "react";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import { ProviderLogo } from "@/components/brand";
import { UnifiedMutationItem } from "../types";
import {
  formatCardDateParts,
  formatMutationAmount,
} from "../utils/riwayat-pdf";

interface RiwayatTransactionListProps {
  items: UnifiedMutationItem[];
  currentPage: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onSelectDebitTransaction: (item: UnifiedMutationItem) => void;
}

function getProviderChipClasses(name: string): string {
  const key = name.trim().toLowerCase();
  if (key.includes("u-let") || key === "ulet") {
    return "bg-[#ebf8e6] text-[#009339] border-[#cce6c6]";
  }
  if (key.includes("gopay")) {
    return "bg-[#e9f5fd] text-[#0073b1] border-[#cbe4f5]";
  }
  if (key.includes("ovo")) {
    return "bg-[#f2ecfb] text-[#5c36a3] border-[#ddd0f5]";
  }
  if (key.includes("dana")) {
    return "bg-[#e8f3fe] text-[#1173c4] border-[#c8e1f9]";
  }
  if (key.includes("shopee")) {
    return "bg-[#fef0ea] text-[#c74919] border-[#fad4c3]";
  }
  return "bg-[#f2f6f4] text-[#35524f] border-[#dae4df]";
}

export const RiwayatTransactionList: React.FC<RiwayatTransactionListProps> = ({
  items,
  currentPage,
  pageSize,
  onPageChange,
  onSelectDebitTransaction,
}) => {
  const total = items.length;
  const pageCount = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, currentPage), pageCount);
  const startIdx = (safePage - 1) * pageSize;
  const pageItems = items.slice(startIdx, startIdx + pageSize);

  return (
    <div className="space-y-2.5">
      {/* Sticky Header Kolom Transaksi (6 Kolom dalam 3 Kelompok Utama) */}
      <div
        className="hidden md:grid grid-cols-[128px_minmax(0,1.55fr)_140px_145px_125px_125px] items-center rounded-[16px] bg-gradient-to-r from-[#022f3a] via-[#045242] to-[#009339] text-white px-4 py-3.5 text-[11.5px] font-extrabold tracking-[0.04em] uppercase shadow-[0_10px_24px_rgba(2,47,58,0.12)] sticky top-[64px] z-20"
        role="row"
      >
        {/* Group 1: Tanggal */}
        <div className="text-center pr-3 border-r border-white/20">
          Tanggal Transaksi
        </div>
        {/* Group 2: Info Transaksi */}
        <div className="text-left pl-4 pr-2">Judul Transaksi</div>
        <div className="text-center px-2">Jenis Transaksi</div>
        <div className="text-center pl-2 pr-3 border-r border-white/20">
          Kategori Transaksi
        </div>
        {/* Group 3: Arah Mutasi */}
        <div className="text-center pl-3 pr-2">Debit</div>
        <div className="text-center pl-2">Kredit</div>
      </div>

      {/* Daftar Card / Empty State */}
      {total === 0 ? (
        <div className="w-full rounded-[20px] border border-dashed border-[#cfe0d3] bg-white py-14 px-6 text-center shadow-[0_4px_14px_rgba(2,47,58,0.02)]">
          <div className="mx-auto mb-3 inline-flex h-12 w-12 items-center justify-center rounded-full bg-[#eef8e8] text-[#009339]">
            <Search className="w-5 h-5" />
          </div>
          <strong className="block font-heading text-[17px] font-bold text-[#022f3a] mb-1">
            Tidak ada transaksi yang sesuai
          </strong>
          <span className="block text-[13.5px] text-[#647d81]">
            Coba ubah pilihan filter untuk melihat catatan lainnya.
          </span>
        </div>
      ) : (
        <div className="space-y-2.5">
          {pageItems.map((item) => {
            const dParts = formatCardDateParts(item.date);
            const isDebit = item.debit > 0;

            return (
              <article
                key={item.id}
                onClick={
                  isDebit ? () => onSelectDebitTransaction(item) : undefined
                }
                role={isDebit ? "button" : undefined}
                tabIndex={isDebit ? 0 : undefined}
                onKeyDown={
                  isDebit
                    ? (e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelectDebitTransaction(item);
                        }
                      }
                    : undefined
                }
                aria-label={`${item.title}. ${item.type}. ${item.category}. ${
                  isDebit ? "Debit" : "Kredit"
                }.`}
                className={`rounded-[18px] border border-[#dce8de] bg-white px-4 py-3.5 shadow-[0_4px_14px_rgba(2,47,58,0.03)] transition-all ${
                  isDebit
                    ? "hover:border-[#7ed957] hover:bg-[#f9fdf8] hover:-translate-y-[1px] hover:shadow-[0_10px_22px_rgba(0,147,57,0.07)] active:scale-[0.997] cursor-pointer"
                    : "cursor-default"
                }`}
              >
                {/* Desktop 6 Columns */}
                <div className="hidden md:grid grid-cols-[128px_minmax(0,1.55fr)_140px_145px_125px_125px] items-center">
                  {/* Kolom 1: Tanggal Transaksi (3 baris) */}
                  <div className="text-center pr-3 border-r border-[#eef3ee]">
                    <span className="block font-heading text-[21px] font-extrabold text-[#022f3a] leading-none mb-1">
                      {dParts.day}
                    </span>
                    <span className="block text-[11px] font-semibold text-[#55716c] leading-tight">
                      {dParts.monthYear}
                    </span>
                    <span className="block text-[10.5px] font-medium text-[#7b9296] mt-0.5">
                      {dParts.time}
                    </span>
                  </div>

                  {/* Kolom 2: Judul Transaksi + Chips Wallet */}
                  <div className="pl-4 pr-2 min-w-0">
                    <strong className="block font-heading text-[14px] font-bold text-[#022f3a] leading-snug break-words">
                      {item.title}
                    </strong>
                    <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
                      {item.sources.map((srcName) => (
                        <span
                          key={srcName}
                          className={`inline-flex items-center gap-1.5 rounded-full border pl-1 pr-2 py-0.5 text-[10.5px] font-bold ${getProviderChipClasses(
                            srcName
                          )}`}
                        >
                          <ProviderLogo
                            id={srcName}
                            name={srcName}
                            size="sm"
                            className="!w-4 !h-4 !p-0.5 !rounded-[5px] !shadow-none"
                          />
                          <span>{srcName}</span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Kolom 3: Jenis Transaksi */}
                  <div className="px-2 flex items-center justify-center">
                    <span className="inline-flex items-center justify-center text-center rounded-full bg-[#f1f6f3] border border-[#dfe9e2] px-2.5 py-1 text-[11px] font-bold text-[#2b4d49]">
                      {item.type}
                    </span>
                  </div>

                  {/* Kolom 4: Kategori Transaksi */}
                  <div className="pl-2 pr-3 border-r border-[#eef3ee] text-center">
                    <span className="text-[12.5px] font-semibold text-[#3f5d5b]">
                      {item.category}
                    </span>
                  </div>

                  {/* Kolom 5: Debit */}
                  <div className="pl-3 pr-2 text-center">
                    <span
                      className={`font-heading text-[13.5px] font-extrabold ${
                        item.debit > 0 ? "text-[#b63c33]" : "text-[#9eb1b4]"
                      }`}
                    >
                      {formatMutationAmount(item.debit, "debit")}
                    </span>
                  </div>

                  {/* Kolom 6: Kredit */}
                  <div className="pl-2 text-center">
                    <span
                      className={`font-heading text-[13.5px] font-extrabold ${
                        item.credit > 0 ? "text-[#009339]" : "text-[#9eb1b4]"
                      }`}
                    >
                      {formatMutationAmount(item.credit, "credit")}
                    </span>
                  </div>
                </div>

                {/* Mobile Compact Stack */}
                <div className="md:hidden space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <span className="block text-[11px] font-semibold text-[#6a8185] mb-0.5">
                        {dParts.day} {dParts.monthYear} · {dParts.time}
                      </span>
                      <strong className="block font-heading text-[14px] font-bold text-[#022f3a] break-words">
                        {item.title}
                      </strong>
                    </div>
                    <div className="text-right shrink-0">
                      {isDebit ? (
                        <span className="font-heading text-[14px] font-extrabold text-[#b63c33]">
                          {formatMutationAmount(item.debit, "debit")}
                        </span>
                      ) : (
                        <span className="font-heading text-[14px] font-extrabold text-[#009339]">
                          {formatMutationAmount(item.credit, "credit")}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#f0f5f0]">
                    <div className="flex flex-wrap gap-1.5">
                      {item.sources.map((srcName) => (
                        <span
                          key={srcName}
                          className={`inline-flex items-center gap-1 rounded-full border pl-1 pr-2 py-0.5 text-[10px] font-bold ${getProviderChipClasses(
                            srcName
                          )}`}
                        >
                          <ProviderLogo
                            id={srcName}
                            name={srcName}
                            size="sm"
                            className="!w-3.5 !h-3.5 !p-0.5 !rounded-[4px] !shadow-none"
                          />
                          <span>{srcName}</span>
                        </span>
                      ))}
                    </div>
                    <span className="text-[11px] font-semibold text-[#4c676b]">
                      {item.type} · {item.category}
                    </span>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Pagination (Hanya tampil jika total > pageSize, yaitu > 15 transaksi) */}
      {pageCount > 1 && (
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3">
          <span className="text-[12.5px] font-medium text-[#5c7579]">
            Menampilkan {startIdx + 1}–{Math.min(startIdx + pageSize, total)}{" "}
            dari {total} transaksi
          </span>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage === 1}
              onClick={() => onPageChange(safePage - 1)}
              aria-label="Halaman sebelumnya"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d6e4d9] bg-white text-[#022f3a] hover:bg-[#f2f7f3] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            {Array.from({ length: pageCount }, (_, i) => i + 1).map((page) => {
              const active = page === safePage;
              return (
                <button
                  key={page}
                  type="button"
                  onClick={() => onPageChange(page)}
                  aria-current={active ? "page" : undefined}
                  aria-label={`Halaman ${page}`}
                  className={`inline-flex h-8 min-w-[32px] px-2 items-center justify-center rounded-lg text-[12.5px] font-bold transition-colors cursor-pointer ${
                    active
                      ? "bg-[#7ed957] text-[#022f3a] border border-[#6cc846]"
                      : "bg-white border border-[#d6e4d9] text-[#022f3a] hover:bg-[#f2f7f3]"
                  }`}
                >
                  {page}
                </button>
              );
            })}

            <button
              type="button"
              disabled={safePage === pageCount}
              onClick={() => onPageChange(safePage + 1)}
              aria-label="Halaman berikutnya"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#d6e4d9] bg-white text-[#022f3a] hover:bg-[#f2f7f3] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
