"use client";

import React from "react";
import { Lock } from "lucide-react";
import { WithdrawMethodOption } from "../types";
import {
  formatWithdrawRupiah,
  formatWithdrawWibDateTime,
} from "../utils/withdraw-helpers";

interface Step3WithdrawReviewProps {
  method: WithdrawMethodOption;
  amount: number;
  reviewTimestampIso: string;
}

export const Step3WithdrawReview: React.FC<Step3WithdrawReviewProps> = ({
  method,
  amount,
  reviewTimestampIso,
}) => {
  const total = amount + method.adminFee;

  return (
    <div className="max-w-[580px] mx-auto space-y-4 animate-fadeIn">
      <h2 className="font-heading text-[21px] font-bold text-[#022f3a]">
        Ringkasan Withdraw
      </h2>

      {/* Total Highlight */}
      <div className="rounded-[20px] border border-[#cce4c7] bg-gradient-to-br from-[#f3fbef] to-[#e9f6e4] px-6 py-5 text-center shadow-[0_8px_22px_rgba(0,147,57,0.06)]">
        <small className="block text-[12px] font-bold uppercase tracking-[0.06em] text-[#456d5c] mb-1">
          Total Penarikan
        </small>
        <strong className="font-heading text-[30px] sm:text-[34px] font-extrabold text-[#022f3a]">
          {formatWithdrawRupiah(total)}
        </strong>
      </div>

      {reviewTimestampIso && (
        <div className="text-center text-[12.5px] font-medium text-[#688084]">
          {formatWithdrawWibDateTime(reviewTimestampIso)}
        </div>
      )}

      {/* Detail Penarikan */}
      <section className="rounded-[20px] border border-[#dce8de] bg-white p-5 shadow-[0_6px_18px_rgba(2,47,58,0.03)]">
        <div className="flex items-center justify-between pb-3 border-b border-[#eaf1eb] mb-3.5">
          <h3 className="text-[12px] font-extrabold tracking-[0.08em] text-[#53716a] uppercase">
            Detail Penarikan
          </h3>
          <span className="text-[11.5px] font-semibold text-[#6a8185]">
            Periksa kembali
          </span>
        </div>

        <div className="space-y-3 text-[13.5px]">
          <div className="flex items-center justify-between gap-4">
            <span className="text-[#698084]">Jenis Transaksi</span>
            <b className="font-semibold text-[#022f3a] text-right">
              Withdraw U-LET
            </b>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[#698084]">Kategori Transaksi</span>
            <b className="font-semibold text-[#022f3a] text-right">Lainnya</b>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[#698084]">Metode Penarikan</span>
            <b className="font-semibold text-[#022f3a] text-right">
              {method.name}
            </b>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[#698084]">Nominal Penarikan</span>
            <b className="font-semibold text-[#022f3a] text-right">
              {formatWithdrawRupiah(amount)}
            </b>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[#698084]">Biaya Administrasi</span>
            <b className="font-semibold text-[#009339] text-right">
              {method.adminFee > 0
                ? formatWithdrawRupiah(method.adminFee)
                : "Rp0"}
            </b>
          </div>

          <div className="flex items-center justify-between gap-4">
            <span className="text-[#698084]">Sumber Dana</span>
            <b className="font-semibold text-[#022f3a] text-right">
              Saldo Utama U-LET
            </b>
          </div>

          <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#eaf1eb]">
            <span className="font-bold text-[#022f3a]">Total Penarikan</span>
            <b className="font-extrabold text-[15.5px] text-[#009339] text-right">
              {formatWithdrawRupiah(total)}
            </b>
          </div>
        </div>
      </section>

      {/* Security Note */}
      <div className="flex items-center gap-2.5 rounded-[14px] border border-[#d6e8d5] bg-[#f4faf2] px-4 py-3 text-[12.5px] text-[#45685a]">
        <Lock className="w-4 h-4 text-[#009339] shrink-0" />
        <span>
          Saldo akan dipotong atau ditahan setelah PIN U-LET berhasil
          diverifikasi.
        </span>
      </div>
    </div>
  );
};
