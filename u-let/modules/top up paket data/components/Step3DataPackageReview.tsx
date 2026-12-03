"use client";

import React from "react";
import {
  formatInternationalPhone,
  formatRupiah,
} from "@/modules/top up pulsa/utils/phone";
import {
  DataPackageFundingSource,
  DataPackageOperatorItem,
  DataPackageProductItem,
} from "../types";

interface Step3DataPackageReviewProps {
  targetPhone: string;
  operator: DataPackageOperatorItem;
  pkg: DataPackageProductItem;
  source: DataPackageFundingSource;
  transactionAt: Date;
}

export const Step3DataPackageReview: React.FC<Step3DataPackageReviewProps> = ({
  targetPhone,
  operator,
  pkg,
  source,
  transactionAt,
}) => {
  const formattedTime =
    new Intl.DateTimeFormat("id-ID", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
      timeZone: "Asia/Jakarta",
    }).format(transactionAt) + " WIB";

  const rows: Array<{ label: string; value: string; isTotal?: boolean }> = [
    { label: "Jenis Transaksi", value: "Isi Ulang Paket Data" },
    { label: "Operator", value: operator.name },
    { label: "Nomor Tujuan", value: formatInternationalPhone(targetPhone) },
    { label: "Kategori Transaksi", value: "Tagihan" },
    { label: "Nama Paket", value: pkg.name },
    { label: "Rincian Paket", value: pkg.detail },
    { label: "Kuota", value: pkg.quota },
    { label: "Masa Berlaku", value: `${pkg.validityDays} hari` },
    { label: "Harga Paket", value: formatRupiah(pkg.hargaPaket) },
    { label: "Biaya Admin", value: formatRupiah(pkg.biayaAdmin) },
    {
      label: "Total Pembayaran",
      value: formatRupiah(pkg.totalPayment),
      isTotal: true,
    },
    { label: "Sumber Dana", value: source.name },
  ];

  return (
    <div className="space-y-4 animate-fadeIn">
      <h2 className="font-heading font-extrabold text-xl text-[#022f3a]">
        Ringkasan Transaksi
      </h2>

      {/* Card Ringkasan Nominal */}
      <div className="p-5 rounded-2xl bg-[#f4fbf1] border border-[#d6eccf] text-center space-y-1">
        <small className="block text-xs font-bold text-[#4e7762]">
          Total Pembayaran
        </small>
        <strong className="block font-heading font-extrabold text-2xl sm:text-3xl text-[#105c31]">
          {formatRupiah(pkg.totalPayment)}
        </strong>
        <div className="text-xs text-[#617b75] font-medium pt-0.5">
          {formattedTime}
        </div>
      </div>

      {/* Card Detail Transaksi (12 baris urutan wajib + highlight Total Pembayaran full-bleed) */}
      <section className="rounded-2xl border border-[#dce8df] bg-white overflow-hidden divide-y divide-[#edf2ee]">
        {rows.map((row) => (
          <div
            key={row.label}
            className={`flex items-start justify-between gap-4 px-4 py-3 text-xs sm:text-[13px] ${
              row.isTotal ? "bg-[#eef9ea]" : ""
            }`}
          >
            <span
              className={`shrink-0 ${
                row.isTotal
                  ? "text-[#146535] font-extrabold"
                  : "text-[#6f847f] font-medium"
              }`}
            >
              {row.label}
            </span>
            <b
              className={`text-right break-words max-w-[60%] ${
                row.isTotal
                  ? "text-[#009339] font-extrabold text-sm"
                  : "text-[#022f3a] font-bold"
              }`}
            >
              {row.value}
            </b>
          </div>
        ))}
      </section>
    </div>
  );
};
