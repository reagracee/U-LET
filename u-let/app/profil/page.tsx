import { Metadata } from "next";
import { ProfileContainer } from "@/modules/profil & pengaturan akun";

export const metadata: Metadata = {
  title: "Profil Saya & Pengaturan Akun | U-LET",
  description:
    "Kelola informasi profil personal, status verifikasi KTP/email, PIN keamanan, dan preferensi akun U-LET.",
};

export default function ProfilPage() {
  return <ProfileContainer />;
}
