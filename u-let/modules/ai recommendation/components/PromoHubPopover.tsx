"use client";

import React from "react";
import { ProviderLogo } from "@/components/brand";
import { ProviderPromoItem } from "../types";

interface PromoHubPopoverProps {
  isOpen: boolean;
  onClose: () => void;
  promos: ProviderPromoItem[];
  merchantName?: string;
}

export const PromoHubPopover: React.FC<PromoHubPopoverProps> = ({
  isOpen,
  onClose,
  promos,
  merchantName = "Kedai Kopi Pagi",
}) => {
  if (!isOpen) return null;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const getProviderColor = (provider: string) => {
    switch (provider.toUpperCase()) {
      case "GOPAY":
        return "bg-[#dff0ff] text-[#1671b4] border-[#b5dbfd]";
      case "OVO":
        return "bg-[#f1e3ff] text-[#6b3e9c] border-[#dfc2fb]";
      case "DANA":
        return "bg-[#e1efff] text-[#1974bb] border-[#b8dcfe]";
      case "SHOPEEPAY":
      case "SHOPEE":
        return "bg-[#fff0e6] text-[#d66d34] border-[#fed8c0]";
      case "BCA":
        return "bg-[#e3edff] text-[#24539d] border-[#bfd7fe]";
      case "ULET":
      default:
        return "bg-[#e1f5d8] text-[#1e783a] border-[#b5e6a2]";
    }
  };

  return (
    <div
      id="promoPopover"
      className="promo-popover relative w-full rounded-2xl bg-white border border-[#dce8de] p-4 shadow-xl mb-4 animate-fadeIn"
      role="region"
      aria-label="Promo Hub Popover"
    >
      {/* Popover Header */}
      <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#edf2ed]">
        <div>
          <div className="flex items-center gap-1.5">
            <span className="font-display font-black text-sm text-[#022f3a]">Promo Hub</span>
            <span className="text-[#009339] font-black text-xs">✦</span>
          </div>
          <p className="text-[11px] text-[#71858a]">
            Promo yang tersedia untuk {merchantName}
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup promo"
          className="w-7 h-7 rounded-lg bg-[#f1f5ef] hover:bg-[#e4ede1] text-[#5e7779] hover:text-[#022f3a] text-lg font-bold flex items-center justify-center transition-colors cursor-pointer"
        >
          &times;
        </button>
      </div>

      {/* 3-Column Promo Grid (WF 11 & MU 11) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 max-h-[320px] overflow-y-auto pr-1">
        {promos.map((promo) => (
          <article
            key={promo.id}
            className="p-3 rounded-xl border border-[#e1eae1] bg-gradient-to-br from-[#fbfdf9] to-[#f4f9f2] flex flex-col justify-between hover:border-[#7ed957] transition-all"
          >
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <ProviderLogo
                  id={promo.provider}
                  name={promo.provider}
                  size="sm"
                />
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-black tracking-wider uppercase border ${getProviderColor(
                    promo.provider
                  )}`}
                >
                  {promo.provider}
                </span>
              </div>
              <h4 className="font-sans font-bold text-xs text-[#022f3a] leading-snug line-clamp-2">
                {promo.title}
              </h4>
            </div>
            <div className="mt-2.5 pt-2 border-t border-[#edf2ed] text-[10px] text-[#71858a]">
              <span>Min. bayar {formatCurrency(promo.min)}</span>
              <span className="block text-[9px] text-[#93a4a7] mt-0.5">{promo.expiry}</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
