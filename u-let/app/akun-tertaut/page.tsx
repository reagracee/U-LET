import { Metadata } from "next";
import { AkunTertautContainer } from "@/modules/akun tertaut/components/AkunTertautContainer";

export const metadata: Metadata = {
  title: "Akun Tertaut - U-LET E-Wallet Vault Aggregator",
  description: "Menghubungkan dan mengelola multi-rekening & e-wallet dalam satu platform terpadu.",
};

export default function AkunTertautPage() {
  return <AkunTertautContainer />;
}
