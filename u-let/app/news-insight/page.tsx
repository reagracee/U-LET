import React, { Suspense } from "react";
import { Metadata } from "next";
import { UletLoader } from "@/components/brand";
import { NewsInsightContainer } from "@/modules/news & insight";

export const metadata: Metadata = {
  title: "News & Insight - U-LET Journal",
  description:
    "Berita terkini, wawasan finansial, keamanan transaksi digital, dan edukasi keuangan resmi dari U-LET.",
};

export default function NewsInsightPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#f5f8f3] flex items-center justify-center p-4">
          <UletLoader size="lg" label="Memuat News & Insight..." />
        </div>
      }
    >
      <NewsInsightContainer />
    </Suspense>
  );
}
