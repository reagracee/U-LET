import { Metadata } from "next";
import { SmartBudgetingContainer } from "@/modules/smart budgeting";

export const metadata: Metadata = {
  title: "Smart Budgeting & Expense Tracking | U-LET",
  description:
    "Rencanakan dan kelola alokasi pengeluaran per kategori secara cerdas, otomatis, dan terpadu bersama U-LET.",
};

export default function SmartBudgetingPage() {
  return <SmartBudgetingContainer />;
}
