"use client";

import React from "react";
import { RecentActivityItem } from "../types";

interface RecentTransactionsWidgetProps {
  activities: RecentActivityItem[];
  onViewAll: () => void;
}

export const RecentTransactionsWidget: React.FC<RecentTransactionsWidgetProps> = ({
  activities,
  onViewAll,
}) => {
  return (
    <section className="bg-white border border-[#e0eae1] rounded-2xl p-5 shadow-xs flex flex-col justify-between">
      <div>
        {/* Header (WF 5) */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-[#022f3a] font-display">Riwayat transaksi</h3>
            <p className="text-[11px] text-[#71858a]">Mutasi terbaru lintas sumber dana.</p>
          </div>
          <button
            type="button"
            onClick={onViewAll}
            className="text-[11px] font-bold text-[#009339] hover:underline cursor-pointer"
          >
            Lihat semua ↗
          </button>
        </div>

        {/* List of recent mutations */}
        <div className="divide-y divide-[#edf2ed]">
          {activities.slice(0, 4).map((item) => {
            const isIncome = item.arahArusDana === "IN";
            const initial = item.metodeAtauTujuan.trim().charAt(0).toUpperCase();

            // Format tanggal/waktu ramah
            const dateObj = new Date(item.waktuTransaksi);
            const timeStr = dateObj.toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
            });

            return (
              <div key={item.id} className="py-3 flex items-center gap-3">
                {/* Provider/Merchant Avatar Badge */}
                <span
                  className={`w-9 h-9 rounded-xl grid place-items-center font-bold text-xs flex-shrink-0 ${
                    isIncome
                      ? "bg-[#e7f5de] text-[#1e783a]"
                      : initial === "S"
                      ? "bg-[#e0eff0] text-[#286674]"
                      : "bg-[#edf5e9] text-[#286b48]"
                  }`}
                >
                  {isIncome ? "+" : initial}
                </span>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <b className="block text-xs font-bold text-[#022f3a] truncate">
                    {item.metodeAtauTujuan.split("·")[0]?.trim() || item.metodeAtauTujuan}
                  </b>
                  <small className="block text-[10px] text-[#8a9a9b] mt-0.5 truncate">
                    {item.metodeAtauTujuan.includes("·")
                      ? `${item.metodeAtauTujuan.split("·")[1]?.trim()} · ${timeStr}`
                      : `${item.jenisTransaksi} · ${timeStr}`}
                  </small>
                </div>

                {/* Amount */}
                <div className="text-right">
                  <span
                    className={`block text-xs font-bold ${
                      isIncome ? "text-[#20864b]" : "text-[#022f3a]"
                    }`}
                  >
                    {isIncome ? "+" : "−"}Rp {item.nominal.toLocaleString("id-ID")}
                  </span>
                  <small className="block text-[9px] text-[#8a9a9b] mt-0.5 font-medium">
                    Berhasil
                  </small>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export default RecentTransactionsWidget;
