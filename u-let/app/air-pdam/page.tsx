import React, { Suspense } from "react";
import { Metadata } from "next";
import { PdamContainer } from "@/modules/top up PDAM";

export const metadata: Metadata = {
  title: "Pembayaran PDAM - U-LET",
  description:
    "Cek dan bayar tagihan air PDAM seluruh provinsi di Indonesia langsung lewat U-LET.",
};

export default function AirPdamPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f5f8f3] flex items-center justify-center text-xs font-bold text-[#022f3a]">
          Memuat Pembayaran PDAM...
        </div>
      }
    >
      <PdamContainer isOpen={true} />
    </Suspense>
  );
}
