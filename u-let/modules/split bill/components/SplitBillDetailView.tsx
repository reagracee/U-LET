"use client";

import React from "react";
import Image from "next/image";
import { CheckCircle2, Info } from "lucide-react";
import { SplitBillItem } from "../types";
import {
  formatDateLabel,
  formatMaskedPhoneDisplay,
  formatRupiah,
  getBillStatusBadge,
  getCurrentMember,
  getInitials,
  getReceivedTotal,
  isCreatorOfBill,
} from "../utils/formatters";

interface SplitBillDetailViewProps {
  bill: SplitBillItem;
  currentUserId: string;
}

export const SplitBillDetailView: React.FC<SplitBillDetailViewProps> = ({
  bill,
  currentUserId,
}) => {
  const creator = isCreatorOfBill(bill, currentUserId);
  const own = getCurrentMember(bill, currentUserId);
  const context: "created" | "received" = creator ? "created" : "received";
  const badge = getBillStatusBadge(bill, context, currentUserId);
  const received = getReceivedTotal(bill);
  const description = bill.note.trim();

  const pillColor =
    badge.tone === "cancelled"
      ? "bg-[#fff2f1] text-[#b84742] border-[#f8d7d5]"
      : badge.tone === "settled"
      ? "bg-[#eaf7e7] text-[#1f7d43] border-[#cde7c6]"
      : "bg-[#eef6f8] text-[#286d78] border-[#d3e6ea]";

  return (
    <section className="space-y-4 animate-fadeIn">
      {/* Foto Tagihan (opsional) */}
      {bill.image && (
        <Image
          src={bill.image}
          alt={`Foto ${bill.title}`}
          width={720}
          height={192}
          unoptimized
          className="w-full h-40 sm:h-48 object-cover rounded-2xl border border-[#e0ebe3]"
        />
      )}

      {/* Identitas Split Bill */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-heading font-extrabold text-xl text-[#022f3a]">
            {bill.title}
          </h1>
          <p className="text-xs text-[#61787d] mt-0.5">
            Dibuat oleh {creator ? "Kamu" : bill.creator.name}
          </p>
        </div>
        <span
          className={`inline-flex items-center px-3 py-1 rounded-full border text-xs font-extrabold shrink-0 ${pillColor}`}
        >
          {badge.label}
        </span>
      </div>

      {/* Ringkasan Metric (2 card sejajar) */}
      <div className="grid grid-cols-2 gap-3">
        <div className="p-3.5 rounded-2xl border border-[#e0ebe3] bg-[#f8fbf8]">
          <small className="block text-[11px] text-[#7c908b] font-semibold">
            Total Split Bill
          </small>
          <strong className="block font-heading font-extrabold text-base text-[#164e36] mt-1">
            {formatRupiah(bill.total)}
          </strong>
        </div>
        <div className="p-3.5 rounded-2xl border border-[#e0ebe3] bg-[#f8fbf8]">
          <small className="block text-[11px] text-[#7c908b] font-semibold">
            Jumlah anggota
          </small>
          <strong className="block font-heading font-extrabold text-base text-[#022f3a] mt-1">
            {bill.members.length} orang
          </strong>
        </div>
      </div>

      {/* Ringkasan Dana Diterima (Creator + SETTLED) */}
      {creator && bill.status === "SETTLED" && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#eef9ea] border border-[#cde9c3]">
          <span className="w-8 h-8 rounded-xl bg-[#009339] text-white grid place-items-center shrink-0">
            <CheckCircle2 className="w-5 h-5" />
          </span>
          <div>
            <small className="block text-[11px] font-bold text-[#1f723f]">
              Total dana diterima di U-LET
            </small>
            <strong className="block font-heading font-extrabold text-lg text-[#0f5129]">
              {formatRupiah(received)}
            </strong>
            <p className="text-xs text-[#316b46] mt-0.5">
              Seluruh anggota selain pembuat sudah menyelesaikan pembayaran.
            </p>
          </div>
        </div>
      )}

      {/* Banner Pembatalan */}
      {bill.status === "CANCELLED" && (
        <div className="flex items-start gap-3 p-4 rounded-2xl bg-[#fff5f4] border border-[#f5d5d2]">
          <span className="w-8 h-8 rounded-xl bg-[#ffe4e2] text-[#b84742] grid place-items-center shrink-0">
            <Info className="w-5 h-5" />
          </span>
          <div>
            <b className="block text-xs font-extrabold text-[#9b342f]">
              Split Bill dibatalkan
            </b>
            <small className="block text-xs text-[#8f4c48] mt-0.5 leading-relaxed">
              {bill.cancelledAt
                ? formatDateLabel(bill.cancelledAt, true)
                : "Tagihan ini tidak lagi aktif."}{" "}
              ·{" "}
              {context === "received" && own?.refunded
                ? "Dana pembayaran kamu telah dikembalikan."
                : "Tidak ada pembayaran lanjutan untuk tagihan ini."}
            </small>
          </div>
        </div>
      )}

      {/* Informasi Tagihan */}
      <div className="rounded-2xl border border-[#e0ebe3] bg-white divide-y divide-[#edf2ee]">
        <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
          <span className="text-[#728783] font-medium">Kategori Transaksi</span>
          <b className="text-[#022f3a] font-bold text-right">{bill.category}</b>
        </div>
        <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
          <span className="text-[#728783] font-medium">Nomor pembuat</span>
          <b className="text-[#022f3a] font-bold text-right">
            {formatMaskedPhoneDisplay(bill.creator.phone)}
          </b>
        </div>
        <div className="flex items-center justify-between gap-3 px-4 py-3 text-xs">
          <span className="text-[#728783] font-medium">Tanggal dibuat</span>
          <b className="text-[#022f3a] font-bold text-right">
            {formatDateLabel(bill.createdAt, true)}
          </b>
        </div>
      </div>

      {/* Accordion Keterangan (opsional) */}
      {description && (
        <details className="group rounded-2xl border border-[#e0ebe3] bg-[#fafcfa] overflow-hidden">
          <summary className="flex items-center justify-between px-4 py-3 text-xs font-bold text-[#022f3a] cursor-pointer list-none">
            <span>Keterangan</span>
            <span className="text-[#1f7d43] font-semibold group-open:hidden">
              Lihat selengkapnya
            </span>
            <span className="text-[#1f7d43] font-semibold hidden group-open:inline">
              Tutup
            </span>
          </summary>
          <div className="px-4 pb-3 pt-1 text-xs text-[#4b6468] leading-relaxed border-t border-[#ebf1ec]">
            {description}
          </div>
        </details>
      )}

      {/* Rincian Anggota */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-heading font-extrabold text-sm text-[#022f3a]">
            Rincian Anggota
          </h2>
          <span className="text-xs text-[#7c908b] font-semibold">
            {bill.members.length} orang
          </span>
        </div>

        <div className="space-y-2">
          {bill.members.map((m) => {
            const isCreatorMember = m.userId === bill.creator.id;
            const isSelf = m.userId === currentUserId;

            const statusText = isCreatorMember
              ? "Pembuat"
              : m.refunded
              ? "Dana dikembalikan"
              : m.paid
              ? "Sudah bayar"
              : bill.status === "CANCELLED"
              ? "Dibatalkan"
              : "Belum bayar";

            const memberTone =
              m.refunded || bill.status === "CANCELLED"
                ? "bg-[#fff2f1] text-[#b84742] border-[#f8d7d5]"
                : m.paid
                ? "bg-[#eaf7e7] text-[#1f7d43] border-[#cde7c6]"
                : isCreatorMember
                ? "bg-[#eef7eb] text-[#1f7d43] border-[#d3e8cc]"
                : "bg-[#eef6f8] text-[#286d78] border-[#d3e6ea]";

            return (
              <div
                key={m.id}
                className="flex items-center gap-3 p-3 rounded-2xl border border-[#e0ebe3] bg-white"
              >
                <span
                  className={`w-10 h-10 rounded-xl font-heading font-extrabold text-xs grid place-items-center shrink-0 overflow-hidden ${
                    isSelf
                      ? "bg-[#eef8e8] text-[#2c8242]"
                      : "bg-[#eaf4f5] text-[#317785]"
                  }`}
                >
                  {m.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={m.avatarUrl}
                      alt={m.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    getInitials(m.name)
                  )}
                </span>

                <div className="flex-1 min-w-0">
                  <b className="block text-xs font-bold text-[#163e43] truncate">
                    {m.name}
                    {isSelf && (
                      <em className="not-italic text-[#009339] ml-1">(Kamu)</em>
                    )}
                  </b>
                  <small className="block text-[11px] text-[#8a9993]">
                    {formatMaskedPhoneDisplay(m.phone)}
                  </small>
                  {m.paid && m.payment && (
                    <small className="block text-[10px] font-semibold text-[#3f7568] mt-0.5">
                      {m.payment.sourceName} · {formatDateLabel(m.paidAt, true)}
                    </small>
                  )}
                </div>

                <div className="text-right shrink-0 space-y-1">
                  <strong className="block font-heading font-extrabold text-xs text-[#022f3a]">
                    {formatRupiah(m.share)}
                  </strong>
                  <span
                    className={`inline-block px-2 py-0.5 rounded-full border text-[10px] font-bold ${memberTone}`}
                  >
                    {statusText}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {creator && bill.status === "CANCELLED" && (
        <p className="text-xs text-[#7c908b] text-center pt-1">
          Split Bill yang dibatalkan tetap tersimpan di riwayat sebagai catatan.
        </p>
      )}
    </section>
  );
};

interface SplitBillConfirmCancelProps {
  bill: SplitBillItem;
}

export const SplitBillConfirmCancel: React.FC<SplitBillConfirmCancelProps> = ({
  bill,
}) => {
  return (
    <section className="max-w-md mx-auto py-8 px-4 text-center space-y-4 animate-fadeIn">
      <div className="w-16 h-16 rounded-2xl bg-[#fff2f1] text-[#c2504b] border border-[#f8d7d5] grid place-items-center mx-auto">
        <Info className="w-7 h-7" />
      </div>
      <span className="inline-block text-[11px] font-extrabold tracking-widest text-[#b84742] uppercase">
        KONFIRMASI
      </span>
      <h1 className="font-heading font-extrabold text-2xl text-[#022f3a]">
        Batalkan Split Bill?
      </h1>
      <p className="text-sm text-[#5e7479] leading-relaxed">
        Tagihan <b className="text-[#022f3a]">{bill.title}</b> akan berhenti
        berjalan. Anggota yang sudah membayar akan menerima pengembalian dana ke
        sumber dana semula.
      </p>
      <div className="flex items-center justify-between px-4 py-3.5 rounded-2xl bg-[#f8fbf8] border border-[#e0ebe3] text-sm">
        <span className="text-[#69807c] font-semibold">Total Split Bill</span>
        <b className="font-heading font-extrabold text-[#022f3a]">
          {formatRupiah(bill.total)}
        </b>
      </div>
    </section>
  );
};
