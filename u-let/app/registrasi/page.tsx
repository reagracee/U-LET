import { Metadata } from "next";
import { RegistrationContainer } from "@/modules/registrasi";

export const metadata: Metadata = {
  title: "Daftar Akun Baru — U-LET",
  description:
    "Daftarkan akun baru U-LET menggunakan nomor HP atau email, verifikasi kode OTP, dan buat 6-digit PIN transaksi aman.",
};

export default function RegistrasiPage() {
  return <RegistrationContainer />;
}
