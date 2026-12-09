"use client";

import React from "react";

interface ServiceItem {
  id: string;
  name: string;
  desc: string;
  iconBg: string;
  iconColor: string;
  action: () => void;
  icon: React.ReactNode;
}

interface ServicesGridProps {
  onSelectService: (serviceName: string) => void;
}

export const ServicesGrid: React.FC<ServicesGridProps> = ({ onSelectService }) => {
  const services: ServiceItem[] = [
    {
      id: "transfer",
      name: "Transfer",
      desc: "Kirim dana",
      iconBg: "bg-[#e7f5de]",
      iconColor: "text-[#186a47]",
      action: () => onSelectService("Transfer"),
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="m22 2-7 20-4-9-9-4Z" />
          <path d="M22 2 11 13" />
        </svg>
      ),
    },
    {
      id: "split-bill",
      name: "Split Bill",
      desc: "Bagi tagihan",
      iconBg: "bg-[#e0eff0]",
      iconColor: "text-[#286d78]",
      action: () => onSelectService("Split Bill"),
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 3v9h9A9 9 0 1 1 12 3Z" />
          <path d="M16 3.5A9 9 0 0 1 20.5 8H16Z" />
        </svg>
      ),
    },
    {
      id: "pulsa",
      name: "Pulsa",
      desc: "Isi ulang pulsa",
      iconBg: "bg-[#f2e8ff]",
      iconColor: "text-[#7857a6]",
      action: () => onSelectService("Pulsa"),
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect height="20" rx="2" width="14" x="5" y="2" />
          <path d="M11 18h2" />
        </svg>
      ),
    },
    {
      id: "paket-data",
      name: "Paket Data",
      desc: "Beli paket internet",
      iconBg: "bg-[#fff0dc]",
      iconColor: "text-[#b47732]",
      action: () => onSelectService("Paket Data"),
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M2 8.8a15 15 0 0 1 20 0M5 12a10.5 10.5 0 0 1 14 0M8.5 15.5a5.5 5.5 0 0 1 7 0M12 19h.01" />
        </svg>
      ),
    },
    {
      id: "game",
      name: "Top Up Game",
      desc: "Voucher game",
      iconBg: "bg-[#e5efff]",
      iconColor: "text-[#4a71b3]",
      action: () => onSelectService("Top Up Game"),
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M6 11h4M8 9v4M16 10h.01M18 12h.01" />
          <path d="M5 6h14a3 3 0 0 1 3 3l-1 9a2 2 0 0 1-3 1l-3-2H9l-3 2a2 2 0 0 1-3-1L2 9a3 3 0 0 1 3-3z" />
        </svg>
      ),
    },
    {
      id: "listrik",
      name: "Listrik PLN",
      desc: "Bayar listrik",
      iconBg: "bg-[#e4f3f4]",
      iconColor: "text-[#428696]",
      action: () => onSelectService("Listrik PLN"),
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 18h6m-5 4h4M8 14a7 7 0 1 1 8 0c-1 .8-1 2-1 2H9s0-1.2-1-2Z" />
        </svg>
      ),
    },
    {
      id: "air",
      name: "Air PDAM",
      desc: "Tagihan air",
      iconBg: "bg-[#e3f5df]",
      iconColor: "text-[#368f4a]",
      action: () => onSelectService("Air PDAM"),
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 22a7 7 0 0 0 7-7c0-4-7-13-7-13S5 11 5 15a7 7 0 0 0 7 7Z" />
        </svg>
      ),
    },
    {
      id: "donasi",
      name: "Donasi Pohon",
      desc: "Aksi hijau",
      iconBg: "bg-[#e8f6e4]",
      iconColor: "text-[#287948]",
      action: () => onSelectService("Donasi Pohon"),
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 22v-7M7 16a5 5 0 0 1-1-9 6 6 0 0 1 12 0 5 5 0 0 1-1 9z" />
          <path d="M8 22h8" />
        </svg>
      ),
    },
    {
      id: "withdraw",
      name: "Tarik Dana",
      desc: "Withdraw saldo",
      iconBg: "bg-[#eaf4ff]",
      iconColor: "text-[#2463eb]",
      action: () => onSelectService("Withdraw"),
      icon: (
        <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" />
        </svg>
      ),
    },
  ];

  return (
    <section className="my-5">
      {/* Section Header matching MU 5 .dash-section-head */}
      <div className="flex items-end justify-between mb-3 gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-[#022f3a] font-heading">
            Layanan U-LET
          </h2>
          <p className="text-[11px] text-[#7d9190] mt-0.5">
            Pilih layanan untuk kebutuhan finansial sehari-hari.
          </p>
        </div>
        <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-[#d6f4c8] text-[#176d36] border border-[#b5e6a2] tracking-wide shrink-0">
          {services.length} LAYANAN
        </span>
      </div>

      {/* Services Grid matching MU 5 .dash-services */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 gap-2.5">
        {services.map((item, idx) => {
          const isEven = idx % 2 === 1;
          return (
            <button
              key={item.id}
              type="button"
              onClick={item.action}
              className={`group px-2 py-3 rounded-2xl border border-[#c4e5b9] shadow-[0_8px_18px_rgba(0,147,57,0.07)] hover:border-[#95d682] hover:shadow-[0_12px_23px_rgba(2,47,58,0.08)] hover:-translate-y-0.5 transition-all text-center flex flex-col items-center justify-center min-h-[96px] cursor-pointer ${
                isEven
                  ? "bg-gradient-to-br from-[#effff2] to-[#d8f2df]"
                  : "bg-gradient-to-br from-[#f4ffef] to-[#e3f5dc]"
              }`}
            >
              <span
                className={`w-[38px] h-[38px] rounded-[13px] grid place-items-center mb-2 text-[#06452e] shadow-[inset_0_1px_0_rgba(255,255,255,0.7),0_5px_12px_rgba(0,147,57,0.13)] group-hover:scale-105 transition-transform ${
                  isEven
                    ? "bg-gradient-to-br from-[#d0f8a8] to-[#7bd85a]"
                    : "bg-gradient-to-br from-[#b6f28d] to-[#6dd34c]"
                }`}
              >
                {item.icon}
              </span>
              <b className="block text-[11px] font-bold text-[#022f3a] leading-tight">
                {item.name}
              </b>
              <small className="block text-[9px] text-[#5c7872] mt-0.5 truncate max-w-full">
                {item.desc}
              </small>
            </button>
          );
        })}
      </div>
    </section>
  );
};

export default ServicesGrid;
