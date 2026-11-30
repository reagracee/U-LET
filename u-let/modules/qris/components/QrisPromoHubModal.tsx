"use client";

import React from "react";
import { X, Sparkles, Tag, Calendar, CheckCircle2 } from "lucide-react";
import { QrisPromoItem } from "../types";
import { ProviderLogo } from "@/components/brand/ProviderLogo";

interface QrisPromoHubModalProps {
  isOpen: boolean;
  onClose: () => void;
  promos: QrisPromoItem[];
}

export function QrisPromoHubModal({
  isOpen,
  onClose,
  promos,
}: QrisPromoHubModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-60 flex items-center justify-center bg-[#022f3a]/50 p-4 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative flex max-h-[85vh] w-full max-w-lg flex-col rounded-3xl border border-white/80 bg-white p-5 shadow-2xl shadow-[#022f3a]/30 sm:p-6">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#e5eee7] pb-4">
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-xl bg-[#e5f8df] text-[#009339]">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-heading text-lg font-bold text-[#022f3a]">
                Promo Hub QRIS
              </h3>
              <p className="text-xs text-[#71858a]">
                {promos.length} penawaran eksklusif mitra pembayaran
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-xl bg-[#f2f7f1] text-[#42676c] transition hover:bg-[#e4efe2]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Content list */}
        <div className="mt-4 flex-1 space-y-3 overflow-y-auto pr-1">
          {promos.length === 0 ? (
            <div className="py-12 text-center text-xs text-[#71858a]">
              Belum ada promo QRIS aktif saat ini.
            </div>
          ) : (
            promos.map((promo) => {
              const formattedPotongan = new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                maximumFractionDigits: 0,
              }).format(promo.nominalPotongan);

              const formattedMin = new Intl.NumberFormat("id-ID", {
                style: "currency",
                currency: "IDR",
                maximumFractionDigits: 0,
              }).format(promo.minimumTransaksi);

              return (
                <div
                  key={promo.id}
                  className="group relative overflow-hidden rounded-2xl border border-[#dfeae2] bg-gradient-to-r from-white to-[#fbfdfa] p-4 shadow-xs transition hover:border-[#8ccc79] hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="flex-shrink-0">
                        <ProviderLogo
                          id={promo.namaProvider.toLowerCase()}
                          name={promo.namaProvider}
                          size="md"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-[#edf8e9] px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#1e783a]">
                            {promo.kodePromo}
                          </span>
                          <span className="flex items-center gap-1 text-[10px] font-semibold text-[#009339]">
                            <CheckCircle2 className="h-3 w-3" />
                            Aktif
                          </span>
                        </div>
                        <h4 className="mt-1 text-sm font-bold text-[#022f3a]">
                          {promo.judulPromo}
                        </h4>
                        <p className="mt-1 text-xs text-[#62777b]">
                          {promo.deskripsiSyarat}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between border-t border-[#f0f5ee] pt-2.5 text-[11px] text-[#71858a]">
                    <div className="flex items-center gap-1">
                      <Tag className="h-3 w-3 text-[#009339]" />
                      <span>Min: {formattedMin}</span>
                    </div>
                    <div className="font-extrabold text-[#009339]">
                      Diskon {formattedPotongan}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="mt-4 border-t border-[#e5eee7] pt-4 text-center">
          <p className="text-[11px] text-[#71858a]">
            Promo otomatis diterapkan oleh <strong>Smart Recommendation</strong>{" "}
            jika sumber dana dan transaksi memenuhi syarat.
          </p>
        </div>
      </div>
    </div>
  );
}
