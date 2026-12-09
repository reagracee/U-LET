"use client";

import React from "react";
import { Receipt } from "lucide-react";
import { RecentActivityItem } from "../types";

interface RecentTransactionsWidgetProps {
  activities: RecentActivityItem[];
  onViewAll: () => void;
}

function formatActivityDateTime(iso: string): string {
  const dateObj = new Date(iso);
  if (Number.isNaN(dateObj.getTime())) return "—";
  const nowKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const txKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(dateObj);
  const timeStr = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(dateObj);

  if (txKey === nowKey) return `Hari ini, ${timeStr}`;

  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const yesterdayKey = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(yesterday);
  if (txKey === yesterdayKey) return `Kemarin, ${timeStr}`;

  const datePart = new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(dateObj);
  return `${datePart}, ${timeStr}`;
}

export const RecentTransactionsWidget: React.FC<RecentTransactionsWidgetProps> = ({
  activities,
  onViewAll,
}) => {
  return (
    <section className="bg-white/85 border border-[#dce7dc] rounded-[18px] p-4 sm:p-[17px] shadow-[0_8px_22px_rgba(2,47,58,0.035)] flex flex-col justify-between min-w-0">
      <div>
        {/* Header (MU 5 .dash-panel-head) */}
        <div className="flex items-start justify-between gap-3 mb-2.5">
          <div>
            <h3 className="text-[15px] font-extrabold text-[#022f3a] font-heading">
              Riwayat transaksi
            </h3>
            <p className="text-[10.5px] text-[#829292] mt-0.5">
              Mutasi terbaru lintas sumber dana.
            </p>
          </div>
          <button
            type="button"
            onClick={onViewAll}
            className="text-[11px] font-extrabold text-[#19804c] hover:underline whitespace-nowrap cursor-pointer"
          >
            Lihat semua ↗
          </button>
        </div>

        {/* List of recent mutations (real account transactions or empty state) */}
        {activities.length === 0 ? (
          <div className="py-10 px-4 text-center rounded-2xl border border-dashed border-[#dce7dc] bg-[#f8fbf7] my-2">
            <Receipt className="w-6 h-6 mx-auto mb-2 text-[#8aa49c]" />
            <b className="block text-xs font-bold text-[#022f3a]">
              Belum ada riwayat transaksi
            </b>
            <p className="text-[11px] text-[#71858a] mt-1">
              Transaksi akunmu akan langsung tercatat di sini.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-[#edf2ed]">
            {activities.slice(0, 4).map((item, idx) => {
              const isIncome = item.arahArusDana === "IN";
              const title =
                item.metodeAtauTujuan.split("·")[0]?.trim() ||
                item.metodeAtauTujuan;
              const sourceLabel = item.metodeAtauTujuan.includes("·")
                ? item.metodeAtauTujuan.split("·")[1]?.trim()
                : item.jenisTransaksi;
              const initial = title.charAt(0).toUpperCase() || "T";
              const badgeColor = isIncome
                ? "bg-[#ed8f35] text-white"
                : idx % 2 === 1
                ? "bg-[#3b6dbb] text-white"
                : "bg-[#0c7e58] text-white";

              return (
                <div
                  key={item.id}
                  onClick={onViewAll}
                  className="py-2.5 flex items-center gap-2.5 cursor-pointer hover:bg-[#f7fbf5] -mx-1.5 px-1.5 rounded-xl transition-colors"
                >
                  <span
                    className={`w-[34px] h-[34px] rounded-[12px] grid place-items-center font-black text-[11px] shrink-0 ${badgeColor}`}
                  >
                    {isIncome ? "+" : initial}
                  </span>

                  <div className="flex-1 min-w-0">
                    <b className="block text-xs font-bold text-[#022f3a] truncate">
                      {title}
                    </b>
                    <small className="block text-[10px] text-[#8b9999] mt-0.5 truncate">
                      {formatActivityDateTime(item.waktuTransaksi)} · {sourceLabel}
                    </small>
                  </div>

                  <div className="text-right shrink-0">
                    <span
                      className={`block text-xs font-extrabold ${
                        isIncome ? "text-[#20864b]" : "text-[#022f3a]"
                      }`}
                    >
                      {isIncome ? "+" : "−"}Rp {item.nominal.toLocaleString("id-ID")}
                    </span>
                    <small className="block text-[9.5px] text-[#8c9b9a] mt-0.5 font-medium">
                      Berhasil
                    </small>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

export default RecentTransactionsWidget;
