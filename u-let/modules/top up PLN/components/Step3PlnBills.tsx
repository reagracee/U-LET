"use client";

import React from "react";
import {
  PlnCustomerInfo,
  PlnNontaglisInfo,
  PlnPostpaidBillInfo,
} from "../types";
import { formatPlnMoney, formatPlnRupiah } from "../utils/pln-helpers";
import { PlnCustomerPreview } from "./PlnCustomerPreview";

interface Step3BPostpaidBillProps {
  customer: PlnCustomerInfo;
  bill: PlnPostpaidBillInfo;
}

export const Step3BPostpaidBill: React.FC<Step3BPostpaidBillProps> = ({
  customer,
  bill,
}) => {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-heading font-extrabold text-[#022f3a]">
        Rincian Tagihan
      </h2>

      <PlnCustomerPreview customer={customer} />

      <section className="p-5 rounded-2xl border border-[#e0eae3] bg-white shadow-[0_7px_20px_rgba(2,47,58,0.045)] overflow-hidden">
        <div className="flex items-center justify-between gap-3 pb-3.5 mb-2 border-b border-[#edf2ee]">
          <div>
            <span className="block text-[10px] font-extrabold tracking-[0.1em] uppercase text-[#7b9086]">
              PERIODE TAGIHAN
            </span>
            <b className="block text-sm font-heading font-extrabold text-[#173e44] mt-1">
              {bill.period}
            </b>
          </div>
          <span className="px-2.5 py-1.5 rounded-full border border-[#f0e4c8] bg-[#fff9ed] text-[#9b7629] text-[10px] font-bold whitespace-nowrap">
            Belum Lunas
          </span>
        </div>

        <div className="divide-y divide-[#f0f4f0] text-xs">
          <div className="grid grid-cols-[1fr_1.15fr] gap-3 py-2.5">
            <span className="text-[#788c84]">Nama Pelanggan</span>
            <b className="text-right font-semibold text-[#254d49] break-words">
              {customer.name}
            </b>
          </div>
          <div className="grid grid-cols-[1fr_1.15fr] gap-3 py-2.5">
            <span className="text-[#788c84]">IDPEL</span>
            <b className="text-right font-mono font-semibold text-[#254d49] break-all">
              {customer.idpel}
            </b>
          </div>
          <div className="grid grid-cols-[1fr_1.15fr] gap-3 py-2.5">
            <span className="text-[#788c84]">Golongan Tarif</span>
            <b className="text-right font-semibold text-[#254d49] break-words">
              {customer.tariffLabel}
            </b>
          </div>
          <div className="grid grid-cols-[1fr_1.15fr] gap-3 py-2.5">
            <span className="text-[#788c84]">Pemakaian Listrik</span>
            <b className="text-right font-semibold text-[#254d49]">
              {new Intl.NumberFormat("id-ID").format(bill.usageKwh)} kWh
            </b>
          </div>
          <div className="grid grid-cols-[1fr_1.15fr] gap-3 py-2.5">
            <span className="text-[#788c84]">PTL (Tagihan Listrik)</span>
            <b className="text-right font-semibold text-[#254d49]">
              {formatPlnMoney(bill.ptl)}
            </b>
          </div>
          <div className="grid grid-cols-[1fr_1.15fr] gap-3 py-2.5">
            <span className="text-[#788c84]">PPJ / PBJT-TL (3%)</span>
            <b className="text-right font-semibold text-[#254d49]">
              {formatPlnMoney(bill.ppj)}
            </b>
          </div>
          <div className="grid grid-cols-[1fr_1.15fr] gap-3 py-2.5">
            <span className="text-[#788c84]">PPN (11%)</span>
            <b className="text-right font-semibold text-[#254d49]">
              {formatPlnMoney(bill.ppn)}
            </b>
          </div>
        </div>

        <div className="mt-2.5 -mx-5 -mb-5 px-5 py-4 bg-[#f1f8ed] flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[#54735e]">
            Total Tagihan PLN
          </span>
          <strong className="text-lg font-heading font-extrabold text-[#168044] text-right">
            {formatPlnMoney(bill.totalBill)}
          </strong>
        </div>
      </section>
    </div>
  );
};

interface Step3CNontaglisBillProps {
  customer: PlnCustomerInfo;
  nontaglis: PlnNontaglisInfo;
}

export const Step3CNontaglisBill: React.FC<Step3CNontaglisBillProps> = ({
  customer,
  nontaglis,
}) => {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-heading font-extrabold text-[#022f3a]">
        Rincian Tagihan
      </h2>

      <PlnCustomerPreview customer={customer} />

      <section className="p-5 rounded-2xl border border-[#e0eae3] bg-white shadow-[0_7px_20px_rgba(2,47,58,0.045)] overflow-hidden">
        <div className="flex items-center justify-between gap-3 pb-3.5 mb-2 border-b border-[#edf2ee]">
          <div>
            <span className="block text-[10px] font-extrabold tracking-[0.1em] uppercase text-[#7b9086]">
              NOMOR REGISTRASI
            </span>
            <b className="block text-sm font-heading font-extrabold text-[#173e44] mt-1 break-all">
              {nontaglis.registrationNumber}
            </b>
          </div>
          <span className="px-2.5 py-1.5 rounded-full border border-[#f0e4c8] bg-[#fff9ed] text-[#9b7629] text-[10px] font-bold whitespace-nowrap">
            Belum Dibayar
          </span>
        </div>

        <div className="divide-y divide-[#f0f4f0] text-xs">
          <div className="grid grid-cols-[1fr_1.15fr] gap-3 py-2.5 items-start">
            <span className="text-[#788c84]">Jenis Layanan</span>
            <b className="text-right font-semibold text-[#254d49] break-words">
              {nontaglis.serviceLabel}
            </b>
          </div>
          <div className="grid grid-cols-[1fr_1.15fr] gap-3 py-2.5 items-start">
            <span className="text-[#788c84]">Rincian Layanan</span>
            <b className="text-right font-semibold text-[#254d49] break-words">
              {nontaglis.serviceDetail}
            </b>
          </div>
          <div className="grid grid-cols-[1fr_1.15fr] gap-3 py-2.5 items-start">
            <span className="text-[#788c84]">Detail Registrasi</span>
            <b className="text-right font-semibold text-[#254d49] break-words">
              {nontaglis.registrationDetail}
            </b>
          </div>
        </div>

        <div className="mt-2.5 -mx-5 -mb-5 px-5 py-4 bg-[#f1f8ed] flex items-center justify-between gap-3">
          <span className="text-xs font-semibold text-[#54735e]">
            Biaya Layanan PLN
          </span>
          <strong className="text-lg font-heading font-extrabold text-[#168044] text-right">
            {formatPlnRupiah(nontaglis.serviceAmount)}
          </strong>
        </div>
      </section>
    </div>
  );
};
