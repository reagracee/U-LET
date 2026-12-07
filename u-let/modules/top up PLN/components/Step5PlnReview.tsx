"use client";

import React from "react";
import {
  PlnFundingSource,
  PlnInquiryResult,
  PlnTokenProductItem,
} from "../types";
import {
  calculateEstimatedKwh,
  formatKwh,
  formatPlnMoney,
  formatPlnRupiah,
  formatPlnWibDateTime,
  getPlnServiceLabel,
} from "../utils/pln-helpers";

interface Step5PlnReviewProps {
  inquiry: PlnInquiryResult;
  tokenProduct?: PlnTokenProductItem | null;
  source: PlnFundingSource;
  totalDue: number;
  adminFee: number;
  timestamp: Date;
}

export const Step5PlnReview: React.FC<Step5PlnReviewProps> = ({
  inquiry,
  tokenProduct,
  source,
  totalDue,
  adminFee,
  timestamp,
}) => {
  const { serviceType, customer, postpaidBill, nontaglis } = inquiry;
  const serviceLabel = getPlnServiceLabel(serviceType);

  const estimatedKwh =
    serviceType === "TOKEN" && tokenProduct
      ? calculateEstimatedKwh(
          tokenProduct.nominal,
          customer.ratePerKwh,
          customer.ppjRate,
          customer.ppnRate
        )
      : 0;

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-heading font-extrabold text-left text-[#022f3a]">
        Ringkasan Transaksi
      </h2>

      {/* Total Pembayaran Card */}
      <div className="rounded-2xl bg-[#eaf6e5] px-5 py-4 text-center">
        <span className="block text-xs font-semibold text-[#42705a]">
          Total Pembayaran
        </span>
        <strong className="block text-3xl font-heading font-extrabold text-[#009339] mt-1 tracking-tight">
          {formatPlnMoney(totalDue)}
        </strong>
      </div>

      {/* Waktu Transaksi */}
      <p className="text-center text-[11px] text-[#7a8f86]">
        {formatPlnWibDateTime(timestamp)}
      </p>

      {/* Card Detail Transaksi sesuai WF 18 Step 5 */}
      <section className="rounded-2xl border border-[#e0eae2] bg-white p-5 shadow-[0_5px_14px_rgba(2,47,58,0.035)] overflow-hidden">
        <h3 className="text-sm font-heading font-extrabold text-[#143f44] mb-2">
          Detail Transaksi
        </h3>

        <div className="divide-y divide-[#eef3ef] text-xs">
          {/* Umum */}
          <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
            <span className="text-[#71867e]">Jenis Transaksi</span>
            <b className="text-right font-semibold text-[#173f44]">
              {serviceLabel}
            </b>
          </div>

          <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
            <span className="text-[#71867e]">Kategori Transaksi</span>
            <b className="text-right font-semibold text-[#173f44]">Tagihan</b>
          </div>

          {/* Detail Pelanggan */}
          <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
            <span className="text-[#71867e]">Nama Pelanggan</span>
            <b className="text-right font-semibold text-[#173f44] break-words">
              {customer.name}
            </b>
          </div>

          <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
            <span className="text-[#71867e]">IDPEL</span>
            <b className="text-right font-mono font-semibold text-[#173f44] break-all">
              {customer.idpel}
            </b>
          </div>

          <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
            <span className="text-[#71867e]">Nomor Meter</span>
            <b className="text-right font-mono font-semibold text-[#173f44] break-all">
              {customer.meterNumber}
            </b>
          </div>

          {/* Prabayar */}
          {serviceType === "TOKEN" && tokenProduct && (
            <>
              <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
                <span className="text-[#71867e]">Golongan Tarif</span>
                <b className="text-right font-semibold text-[#173f44] break-words">
                  {customer.tariffLabel}
                </b>
              </div>
              <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
                <span className="text-[#71867e]">Nominal Token</span>
                <b className="text-right font-semibold text-[#173f44]">
                  {formatPlnRupiah(tokenProduct.nominal)}
                </b>
              </div>
              <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
                <span className="text-[#71867e]">Jumlah kWh</span>
                <b className="text-right font-semibold text-[#173f44]">
                  {formatKwh(estimatedKwh)}
                </b>
              </div>
            </>
          )}

          {/* Pascabayar */}
          {serviceType === "POSTPAID" && postpaidBill && (
            <>
              <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
                <span className="text-[#71867e]">Golongan Tarif</span>
                <b className="text-right font-semibold text-[#173f44] break-words">
                  {customer.tariffLabel}
                </b>
              </div>
              <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
                <span className="text-[#71867e]">Periode Tagihan</span>
                <b className="text-right font-semibold text-[#173f44]">
                  {postpaidBill.period}
                </b>
              </div>
              <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
                <span className="text-[#71867e]">Pemakaian Listrik</span>
                <b className="text-right font-semibold text-[#173f44]">
                  {new Intl.NumberFormat("id-ID").format(postpaidBill.usageKwh)}{" "}
                  kWh
                </b>
              </div>
              <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
                <span className="text-[#71867e]">Total Tagihan PLN</span>
                <b className="text-right font-semibold text-[#173f44]">
                  {formatPlnMoney(postpaidBill.totalBill)}
                </b>
              </div>
            </>
          )}

          {/* Non-Taglis */}
          {serviceType === "NON_TAGLIS" && nontaglis && (
            <>
              <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
                <span className="text-[#71867e]">Nomor Registrasi</span>
                <b className="text-right font-mono font-semibold text-[#173f44] break-all">
                  {nontaglis.registrationNumber}
                </b>
              </div>
              <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
                <span className="text-[#71867e]">Jenis Layanan</span>
                <b className="text-right font-semibold text-[#173f44] break-words">
                  {nontaglis.serviceLabel}
                </b>
              </div>
              <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
                <span className="text-[#71867e]">Rincian Layanan</span>
                <b className="text-right font-semibold text-[#173f44] break-words">
                  {nontaglis.serviceDetail}
                </b>
              </div>
              <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
                <span className="text-[#71867e]">Biaya Layanan PLN</span>
                <b className="text-right font-semibold text-[#173f44]">
                  {formatPlnRupiah(nontaglis.serviceAmount)}
                </b>
              </div>
            </>
          )}

          {/* Biaya Admin */}
          <div className="grid grid-cols-[1fr_1.25fr] gap-3 py-2.5">
            <span className="text-[#71867e]">Biaya Admin</span>
            <b className="text-right font-semibold text-[#173f44]">
              {formatPlnRupiah(adminFee)}
            </b>
          </div>
        </div>

        {/* Total Pembayaran Highlight */}
        <div className="mt-1 -mx-5 px-5 py-3.5 bg-[#edf8e8] flex items-center justify-between gap-3">
          <span className="text-xs font-bold text-[#316f43]">
            Total Pembayaran
          </span>
          <b className="text-[15px] font-heading font-extrabold text-[#00873a]">
            {formatPlnMoney(totalDue)}
          </b>
        </div>

        {/* Sumber Dana */}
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
