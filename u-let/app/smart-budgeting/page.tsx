import { Suspense } from "react";
import { Metadata } from "next";
import { SmartBudgetingContainer } from "@/modules/smart budgeting";

export const metadata: Metadata = {
  title: "Smart Budgeting & Expense Tracking | U-LET",
  description:
    "Rencanakan dan kelola alokasi pengeluaran per kategori secara cerdas, otomatis, dan terpadu bersama U-LET.",
};

export default function SmartBudgetingPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-[#eff6ed] text-xs font-bold text-[#022f3a]">
          Memuat data Smart Budgeting U-LET...
        </div>
      }
    >
      <SmartBudgetingContainer />
    </Suspense>
  );
}
