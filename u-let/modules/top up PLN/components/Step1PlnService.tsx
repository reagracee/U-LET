"use client";

import React from "react";
import { Check, FileText, Gauge, Lock, Zap } from "lucide-react";
import { PlnServiceType } from "../types";

interface Step1PlnServiceProps {
  selectedService: PlnServiceType | "";
  onSelectService: (service: PlnServiceType) => void;
}

const SERVICE_CARDS: {
  id: PlnServiceType;
  kicker: string;
  label: string;
  description: string;
  surfaceClass: string;
  iconBgClass: string;
  circleClass: string;
  dotClass: string;
  Icon: React.ComponentType<{ className?: string; strokeWidth?: number }>;
}[] = [
  {
    id: "TOKEN",
    kicker: "TOKEN LISTRIK",
    label: "Prabayar",
    description: "Beli Stroom Token untuk mengisi meter prabayar.",
    surfaceClass:
      "from-[#f8fdf4] via-[#f1fbe9] to-[#e9f8de] border-[#dcecd6]",
    iconBgClass: "bg-[#e2f5d8] text-[#178a44]",
    circleClass: "border-[#9ad97d]/30",
    dotClass: "bg-[#7ed957]/55",
    Icon: Zap,
  },
  {
    id: "POSTPAID",
    kicker: "TAGIHAN BULANAN",
    label: "Pascabayar",
    description: "Cek rincian pemakaian dan bayar tagihan listrik.",
    surfaceClass:
      "from-[#f4fbfc] via-[#ebf6f8] to-[#e3f1f5] border-[#d6e7ec]",
    iconBgClass: "bg-[#dcf0f4] text-[#1e7184]",
    circleClass: "border-[#7ec0ce]/30",
    dotClass: "bg-[#428696]/45",
    Icon: FileText,
  },
  {
    id: "NON_TAGLIS",
    kicker: "LAYANAN PLN",
    label: "Non-Taglis",
    description: "Bayar penyambungan, perubahan daya, dan layanan lain.",
    surfaceClass:
      "from-[#f4fbf8] via-[#eaf6f1] to-[#e1f1ea] border-[#d4e9df]",
    iconBgClass: "bg-[#d9efe5] text-[#157a55]",
    circleClass: "border-[#77c9a6]/30",
    dotClass: "bg-[#2aa577]/45",
    Icon: Gauge,
  },
];

export const Step1PlnService: React.FC<Step1PlnServiceProps> = ({
  selectedService,
  onSelectService,
}) => {
  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-lg font-heading font-extrabold text-[#022f3a] tracking-tight">
          Pilih Layanan PLN
        </h2>
        <span className="w-8 h-8 rounded-xl bg-[#eef8e9] text-[#009339] grid place-items-center shrink-0">
          <Zap className="w-4.5 h-4.5" strokeWidth={2.1} />
        </span>
      </div>

      {/* Tiga Card Layanan PLN (WF 18 Step 1) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {SERVICE_CARDS.map((card) => {
          const active = selectedService === card.id;
          const IconComponent = card.Icon;

          return (
            <button
              key={card.id}
              type="button"
              onClick={() => onSelectService(card.id)}
              aria-pressed={active}
              className={`group relative overflow-hidden min-h-[164px] p-4 rounded-2xl border bg-gradient-to-br text-center flex flex-col items-center justify-center gap-2.5 shadow-[0_5px_14px_rgba(2,47,58,0.04)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#85ce70] hover:shadow-[0_12px_24px_rgba(2,47,58,0.09)] active:scale-[0.98] ${
                card.surfaceClass
              } ${
                active
                  ? "!border-[#009339] ring-1 ring-[#7ed957]/60"
                  : ""
              }`}
            >
              {/* Dekorasi lingkaran kanan atas & titik aksen kiri bawah */}
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute -top-10 -right-10 w-28 h-28 rounded-full border ${card.circleClass}`}
              />
              <span
                aria-hidden="true"
                className={`pointer-events-none absolute bottom-3.5 left-3.5 w-2 h-2 rounded-full ${card.dotClass}`}
              />

              {active && (
                <span className="absolute top-2.5 right-2.5 z-10 w-5 h-5 rounded-full bg-[#009339] text-white grid place-items-center">
                  <Check className="w-3 h-3" strokeWidth={3} />
                </span>
              )}

              <span className="relative z-10 text-[9px] font-extrabold tracking-[0.1em] uppercase text-[#567668]">
                {card.kicker}
              </span>

              <span
                className={`relative z-10 w-12 h-12 rounded-2xl grid place-items-center transition-transform group-hover:scale-105 ${card.iconBgClass}`}
              >
                <IconComponent className="w-6 h-6" strokeWidth={2} />
              </span>

              <div className="relative z-10 space-y-1">
                <strong className="block text-sm font-heading font-extrabold text-[#022f3a]">
                  {card.label}
                </strong>
                <small className="block text-[11px] text-[#5e7770] leading-relaxed">
                  {card.description}
                </small>
              </div>
            </button>
          );
        })}
      </div>

      {/* Info Note sesuai WF 18 */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[#e0eae2] bg-[#f7fbf7] text-xs text-[#4b6a60]">
        <div className="flex items-center gap-2.5">
          <Lock className="w-4 h-4 text-[#009339] shrink-0" strokeWidth={2} />
          <span>Pembayaran diproses dengan konfirmasi dan PIN U-LET.</span>
        </div>
        <span className="text-[#7ed957] text-sm select-none" aria-hidden="true">
          ✦
        </span>
      </div>
    </div>
  );
};
