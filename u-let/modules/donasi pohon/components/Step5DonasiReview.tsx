"use client";

import React from "react";
import { DonasiFundingSource, DonasiProgramItem } from "../types";
import {
  formatDonasiDateTime,
  formatDonasiMoney,
} from "../utils/donasi-helpers";
import { ProgramArtSvg } from "./ProgramArtSvg";

interface Step5DonasiReviewProps {
  program: DonasiProgramItem;
  amount: number;
  selectedSource: DonasiFundingSource | null;
  reviewTimestampIso: string;
}

export const Step5DonasiReview: React.FC<Step5DonasiReviewProps> = ({
  program,
  amount,
  selectedSource,
  reviewTimestampIso,
}) => {
  return (
    <div className="max-w-[580px] mx-auto animate-fadeIn">
      <h2 className="font-heading text-[21px] font-bold text-[#022f3a] mb-4">
        Ringkasan Donasi
      </h2>

      {/* Nominal Highlight */}
      <div className="rounded-[20px] border border-[#cde5c8] bg-gradient-to-br from-[#f3fbef] to-[#e9f6e4] px-6 py-5 text-center shadow-[0_8px_22px_rgba(0,147,57,0.06)]">
        <small className="block text-[12px] font-bold uppercase tracking-[0.06em] text-[#456d5c] mb-1">
          Nominal donasi
        </small>
        <strong className="font-heading text-[30px] sm:text-[34px] font-extrabold text-[#022f3a]">
          {formatDonasiMoney(amount)}
        </strong>
      </div>

      <div className="text-center text-[12.5px] font-medium text-[#688084] my-3">
        {reviewTimestampIso ? formatDonasiDateTime(reviewTimestampIso) : ""}
      </div>

      {/* Program Card */}
      <section className="flex items-center gap-4 rounded-[18px] border border-[#dce8de] bg-white p-3.5 shadow-[0_4px_14px_rgba(2,47,58,0.03)] mb-4">
        <div className="w-[96px] aspect-video rounded-[10px] overflow-hidden shrink-0 bg-[#edf6ea]">
          <ProgramArtSvg
            slug={program.slug}
            programName={program.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="min-w-0">
          <small className="block text-[10px] font-extrabold tracking-[0.08em] text-[#009339] uppercase mb-0.5">
            TUJUAN DONASI
          </small>
          <b className="block font-heading text-[15px] font-bold text-[#022f3a] truncate">
            {program.name}
          </b>
          <span className="block text-[12.5px] text-[#667f83] truncate">
            {program.partnerName} · {program.location}
          </span>
        </div>
      </section>

      {/* Detail Transaksi Card */}
      <section className="rounded-[20px] border border-[#dce8de] bg-white p-5 shadow-[0_6px_18px_rgba(2,47,58,0.03)]">
        <h3 className="text-[12px] font-extrabold tracking-[0.08em] text-[#53716a] uppercase pb-3 border-b border-[#eaf1eb] mb-3">
          Detail Transaksi
        </h3>

        <div className="space-y-3 text-[13.5px]">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#698084]">Jenis Transaksi</span>
            <b className="font-semibold text-[#022f3a] text-right">
              Donasi Pohon
            </b>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[#698084]">Kategori Transaksi</span>
            <b className="font-semibold text-[#022f3a] text-right">
              Sosial &amp; Keluarga
            </b>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[#698084]">Nominal Donasi</span>
            <b className="font-semibold text-[#022f3a] text-right">
              {formatDonasiMoney(amount)}
            </b>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[#698084]">Biaya Admin</span>
            <b className="font-semibold text-[#009339] text-right">Rp0</b>
          </div>

          <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#eaf1eb]">
            <span className="font-bold text-[#022f3a]">Total Pembayaran</span>
            <b className="font-extrabold text-[15px] text-[#009339] text-right">
              {formatDonasiMoney(amount)}
            </b>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2 border-t border-dashed border-[#dfeadd]">
            <span className="text-[#698084]">Sumber Dana</span>
            <b className="font-semibold text-[#022f3a] text-right">
              {selectedSource?.name || "—"}
            </b>
          </div>
        </div>
      </section>
    </div>
  );
};
