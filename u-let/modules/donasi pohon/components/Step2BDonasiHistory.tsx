"use client";

import React, { useMemo, useState } from "react";
import { Search, Sprout } from "lucide-react";
import { DonasiHistoryRecord } from "../types";
import {
  formatDonasiDateTime,
  formatDonasiMoney,
  getDistributionStatusLabel,
  getPaymentStatusLabel,
} from "../utils/donasi-helpers";
import { ProgramArtSvg } from "./ProgramArtSvg";

interface Step2BDonasiHistoryProps {
  history: DonasiHistoryRecord[];
  summary: {
    totalAccumulated: number;
    successCount: number;
    distributedCount: number;
  };
}

export const Step2BDonasiHistory: React.FC<Step2BDonasiHistoryProps> = ({
  history,
  summary,
}) => {
  const [searchQuery, setSearchQuery] = useState("");

  const filteredHistory = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const sorted = [...history].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
    if (!q) return sorted;

    return sorted.filter((record) => {
      const paymentLabel = getPaymentStatusLabel(record.paymentStatus);
      const distLabel = getDistributionStatusLabel(
        record.paymentStatus,
        record.distributionStatus
      );
      const haystack = `${record.programName} ${record.referenceCode} ${paymentLabel} ${distLabel}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [history, searchQuery]);

  return (
    <div className="max-w-[820px] mx-auto pb-20 animate-fadeIn">
      <h2 className="font-raleway text-[22px] font-bold text-[#022f3a] mb-4">
        Riwayat Donasi
      </h2>

      {/* Sticky Accumulation Summary + Search Toolbar */}
      <div className="sticky top-0 z-10 bg-white/95 backdrop-blur-sm pb-3 pt-1">
        <section className="rounded-[20px] border border-[#cce4c7] bg-gradient-to-br from-[#f2faee] via-[#ebf6e7] to-[#e4f2de] p-5 shadow-[0_8px_22px_rgba(0,147,57,0.06)] mb-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <div className="text-[11px] font-extrabold tracking-[0.09em] text-[#456d5c] uppercase mb-1">
                TOTAL AKUMULASI DONASI
              </div>
              <div className="font-raleway text-[28px] sm:text-[32px] font-extrabold text-[#022f3a] leading-tight">
                {formatDonasiMoney(summary.totalAccumulated)}
              </div>
            </div>

            <div className="flex items-center gap-5 sm:gap-6">
              <div>
                <small className="block text-[11.5px] text-[#55756d] mb-0.5">
                  Donasi berhasil
                </small>
                <b className="text-[15px] font-bold text-[#022f3a]">
                  {summary.successCount} transaksi
                </b>
              </div>
              <div className="h-8 w-[1px] bg-[#cbe0c7]" />
              <div>
                <small className="block text-[11.5px] text-[#55756d] mb-0.5">
                  Telah disalurkan
                </small>
                <b className="text-[15px] font-bold text-[#009339]">
                  {summary.distributedCount} transaksi
                </b>
              </div>
            </div>
          </div>
        </section>

        <div className="relative">
          <Search className="w-4 h-4 text-[#6d8589] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari program atau nomor referensi"
            aria-label="Cari riwayat donasi"
            className="w-full rounded-[14px] border border-[#d6e4d9] bg-white pl-10 pr-4 py-2.5 text-[14px] text-[#022f3a] placeholder:text-[#869ba0] focus:outline-none focus:border-[#009339] focus:ring-2 focus:ring-[#7ed957]/30 transition-all"
          />
        </div>
      </div>

      {/* History Cards */}
      <div className="space-y-3 mt-1">
        {filteredHistory.length === 0 ? (
          <div className="rounded-[20px] border border-dashed border-[#d4e3d7] bg-[#fafdfa] py-12 px-6 text-center text-[#688185]">
            <Sprout className="w-8 h-8 mx-auto mb-2.5 text-[#7ed957]" />
            <p className="text-[14px] font-medium">
              {searchQuery.trim()
                ? "Tidak ada riwayat donasi yang sesuai dengan pencarian."
                : "Belum ada riwayat donasi."}
            </p>
          </div>
        ) : (
          filteredHistory.map((record) => {
            const paymentLabel = getPaymentStatusLabel(record.paymentStatus);
            const distLabel = getDistributionStatusLabel(
              record.paymentStatus,
              record.distributionStatus
            );

            const paymentBadgeClass =
              record.paymentStatus === "SUCCESS"
                ? "bg-[#e8f7e4] text-[#009339] border-[#c9e9c2]"
                : record.paymentStatus === "PENDING"
                ? "bg-[#fff8e4] text-[#b7791f] border-[#f4e0a8]"
                : "bg-[#fdecec] text-[#c53030] border-[#f7c5c5]";

            const distBadgeClass =
              record.paymentStatus !== "SUCCESS"
                ? "bg-[#f3f6f4] text-[#6d8084] border-[#dfe7e2]"
                : record.distributionStatus === "DISTRIBUTED"
                ? "bg-[#e6f4f1] text-[#022f3a] border-[#c4e0db]"
                : "bg-[#f4f8f2] text-[#456b54] border-[#dce9d9]";

            return (
              <article
                key={record.id}
                className="flex items-center gap-3.5 rounded-[18px] border border-[#dce8de] bg-white p-3.5 sm:p-4 shadow-[0_4px_14px_rgba(2,47,58,0.03)]"
              >
                <div className="w-[78px] sm:w-[92px] aspect-video rounded-[10px] overflow-hidden shrink-0 bg-[#edf6ea]">
                  <ProgramArtSvg
                    slug={record.programSlug}
                    programName={record.programName}
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <b className="block font-raleway text-[14.5px] sm:text-[15.5px] font-bold text-[#022f3a] truncate">
                    {record.programName}
                  </b>
                  <small className="block text-[12px] text-[#698084] mt-0.5 truncate">
                    {formatDonasiDateTime(record.createdAt)} ·{" "}
                    {record.referenceCode}
                  </small>
                  <div className="flex flex-wrap items-center gap-1.5 mt-2">
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${paymentBadgeClass}`}
                    >
                      {paymentLabel}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${distBadgeClass}`}
                    >
                      {distLabel}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0 pl-2">
                  <span className="font-raleway text-[15px] sm:text-[16px] font-extrabold text-[#022f3a]">
                    {formatDonasiMoney(record.amount)}
                  </span>
                </div>
              </article>
            );
          })
        )}
      </div>
    </div>
  );
};
