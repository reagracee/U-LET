import { Metadata } from "next";
import { DashboardContainer } from "@/modules/dashboard";

export const metadata: Metadata = {
  title: "Dashboard Utama — U-LET",
  description:
    "Beranda Dashboard & E-Wallet Vault Aggregator U-LET. Pantau total saldo likuiditas teragregasi, mutasi transaksi terbaru, dan akses cepat.",
};

export default function DashboardPage() {
  return <DashboardContainer />;
}
