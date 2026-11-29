import { Metadata } from "next";
import { KycContainer } from "@/modules/verifikasi KTP";

export const metadata: Metadata = {
  title: "Verifikasi Identitas & e-KYC | U-LET",
  description:
    "Panduan dan proses verifikasi KTP serta biometrik wajah U-LET Universal Wallet.",
};

export default function VerifikasiKtpPage() {
  return <KycContainer />;
}
