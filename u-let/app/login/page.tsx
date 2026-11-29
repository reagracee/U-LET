import { Metadata } from "next";
import { LoginContainer } from "@/modules/login";

export const metadata: Metadata = {
  title: "Masuk ke Akun — U-LET",
  description:
    "Masuk ke akun U-LET menggunakan nomor HP atau email beserta PIN 6 digit untuk mengakses kembali seluruh keuanganmu.",
};

export default function LoginPage() {
  return <LoginContainer />;
}
