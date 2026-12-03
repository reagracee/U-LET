"use client";

import React from "react";
import { PulsaFundingSource, PulsaOperatorItem, PulsaProductItem } from "../types";
import { formatInternationalPhone, formatRupiah } from "../utils/phone";

interface Step3PulsaReviewProps {
  targetPhone: string;
  operator: PulsaOperatorItem;
  product: PulsaProductItem;
  source: PulsaFundingSource;
  transactionAt: Date;
}

export const Step3PulsaReview: React.FC<Step3PulsaReviewProps> = ({
  targetPhone,
  operator,
  product,
  source,
  transactionAt,
}) => {
  const formattedTime = new Intl.DateTimeFormat("id-ID", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
    timeZone: "Asia/Jakarta",
  }).format(transactionAt);

  const rows: Array<{ label: string; value: string; highlight?: boolean }> = [
    { label: "Jenis Transaksi", value: "Isi Ulang Pulsa" },
    { label: "Operator", value: operator.name },
    { label: "Nomor Tujuan", value: formatInternationalPhone(targetPhone) },
    { label: "Kategori Transaksi", value: "Tagihan" },
    { label: "Masa Aktif", value: `${product.masaBerlakuHari} hari` },
    { label: "Nominal Pulsa", value: formatRupiah(product.nominal) },
    { label: "Biaya Admin", value: formatRupiah(product.biayaAdmin) },
    {
      label: "Harga Pulsa",
      value: formatRupiah(product.hargaAkhir),
      highlight: true,
    },
    { label: "Sumber Dana", value: source.name },
  ];

  return (
    <div className="space-y-4 animate-fadeIn">
      <h2 className="font-heading font-extrabold text-xl text-[#022f3a]">
        Ringkasan Transaksi
      </h2>

      {/* Card Nominal Transaksi */}
      <div className="p-5 rounded-2xl bg-[#f4fbf1] border border-[#d6eccf] text-center space-y-1">
        <small className="block text-xs font-bold text-[#4e7762]">
          Nominal transaksi
        </small>
        <strong className="block font-heading font-extrabold text-2xl sm:text-3xl text-[#105c31]">
          {formatRupiah(product.hargaAkhir)}
        </strong>
        <div className="text-xs text-[#617b75] font-medium pt-0.5">
          {formattedTime} WIB
        </div>
      </div>

      {/* Card Detail Transaksi (9 baris urutan wajib) */}
      <section className="rounded-2xl border border-[#dce8df] bg-white divide-y divide-[#edf2ee]">
        {rows.map((row) => (
          <div
            key={row.label}
            className="flex items-start justify-between gap-4 px-4 py-3 text-xs sm:text-[13px]"
          >
            <span className="text-[#6f847f] font-medium shrink-0">
              {row.label}
            </span>
            <b
              className={`text-right break-words max-w-[60%] ${
                row.highlight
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
