"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ProfileSidebar } from "./ProfileSidebar";
import { ProfileHeader } from "./ProfileHeader";
import { ProfileMainView } from "./ProfileMainView";
import { EditProfileSubpage } from "./EditProfileSubpage";
import { ManageAccountSubpage } from "./ManageAccountSubpage";
import { ProfileModals } from "./ProfileModals";
import { UletLoader } from "@/components/brand";
import { readClientSession, syncClientSession } from "@/lib/client-session";
import {
  UserProfileData,
  UpdateProfileInput,
  ChangePinInput,
  LanguagePreference,
} from "../types";

export const ProfileContainer: React.FC = () => {
  const router = useRouter();

  // Subview State: "main" | "edit-profile" | "manage-account"
  const [currentView, setCurrentView] = useState<"main" | "edit-profile" | "manage-account">("main");

  // Active Modal State
  const [activeModal, setActiveModal] = useState<
    "terms" | "privacy" | "settings" | "help" | "language" | "logout" | "rating-complaint" | null
  >(null);

  // Toast Notification
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Initial neutral state (terhidrasi dari session & API tanpa membocorkan data mockup/demo)
  const [profile, setProfile] = useState<UserProfileData>({
    id: "",
    userId: "",
    namaLengkap: "",
    urlFotoProfil: null,
    nomorHp: "",
    nomorHpMasked: "",
    email: "",
    emailMasked: "",
    statusVerifikasiEmail: false,
    statusKyc: "UNVERIFIED",
    kodeReferral: "-",
    preferensiBahasa: "ID",
    versiAplikasi: "1.0.0",
    urlSyaratKetentuan: "/terms",
    urlKebijakanPrivasi: "/privacy",
    limitTransaksi: 2000000,
  });

  const [isLoading, setIsLoading] = useState(true);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Muat data profil dari API saat inisialisasi
  const fetchProfile = async () => {
    try {
      const session = readClientSession();
      if (session.nama || session.email || session.nomorHp) {
        setProfile((prev) => ({
          ...prev,
          userId: session.userId || prev.userId,
          namaLengkap: session.nama || prev.namaLengkap,
          email: session.email || prev.email,
          nomorHp: session.nomorHp || prev.nomorHp,
          statusKyc: session.statusKyc ? "VERIFIED" : "UNVERIFIED",
          urlFotoProfil: session.urlFotoProfil || prev.urlFotoProfil,
        }));
      }

      const currentUserId = session.userId || "demo-user-id";
      const res = await fetch(`/api/profile?userId=${encodeURIComponent(currentUserId)}`);
      const avatarFromStorage = session.urlFotoProfil;

      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          const loadedData: UserProfileData = json.data;
          if (!loadedData.urlFotoProfil && avatarFromStorage) {
            loadedData.urlFotoProfil = avatarFromStorage;
          }
          setProfile(loadedData);
          syncClientSession({
            id: loadedData.userId,
            nama: loadedData.namaLengkap,
            email: loadedData.email,
            nomorHp: loadedData.nomorHp,
            statusKyc: loadedData.statusKyc === "VERIFIED",
            limitTransaksi: loadedData.limitTransaksi,
            urlFotoProfil: loadedData.urlFotoProfil,
          });
        }
      } else if (avatarFromStorage) {
        setProfile((prev) => ({ ...prev, urlFotoProfil: avatarFromStorage }));
      }
    } catch (err) {
      console.warn("Gagal memuat data profil dari server:", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  // Handler: Navigasi Tombol Kembali di Header
  const handleHeaderBack = () => {
    if (currentView === "edit-profile" || currentView === "manage-account") {
      setCurrentView("main");
    } else {
      router.push("/dashboard");
    }
  };

  // Handler: Simpan Perubahan Edit Profil
  const handleSaveProfile = async (input: UpdateProfileInput): Promise<boolean> => {
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update-profile",
          userId: profile.userId,
          ...input,
        }),
      });

      const json = await res.json();
      if (json.success) {
        await fetchProfile();

        // Update localStorage
        try {
          const stored = localStorage.getItem("u_let_user");
          const parsed = stored ? JSON.parse(stored) : {};
          parsed.nama = input.namaLengkap;
          parsed.email = input.email;
          parsed.nomor_hp = input.nomorHp;
          if (input.urlFotoProfil) {
            localStorage.setItem("u_let_avatar", input.urlFotoProfil);
            parsed.urlFotoProfil = input.urlFotoProfil;
          }
          localStorage.setItem("u_let_user", JSON.stringify(parsed));
        } catch {}

        showToast("Perubahan data profil berhasil disimpan!");
        return true;
      } else {
        showToast(json.error || "Gagal menyimpan perubahan profil.");
        return false;
      }
    } catch {
      showToast("Terjadi kesalahan saat menyimpan data profil.");
      return false;
    }
  };

  // Handler: Kirim OTP Verifikasi Email
  const handleSendEmailOtp = async (email: string) => {
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "send-email-otp",
          userId: profile.userId,
          email,
        }),
      });
      const json = await res.json();
      return { success: json.success, debugOtp: json.debugOtp };
    } catch {
      return { success: false };
    }
  };

  // Handler: Verifikasi OTP Email
  const handleVerifyEmailOtp = async (email: string, otp: string): Promise<boolean> => {
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify-email-otp",
          userId: profile.userId,
          email,
          kodeOtp: otp,
        }),
      });
      const json = await res.json();
      if (json.success) {
        setProfile((prev) => ({ ...prev, statusVerifikasiEmail: true }));
        showToast("Alamat email berhasil diverifikasi!");
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // Handler: Ubah PIN Keamanan
  const handleChangePin = async (input: ChangePinInput) => {
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "change-pin",
          userId: profile.userId,
          ...input,
        }),
      });
      const json = await res.json();
      return json;
    } catch (err: any) {
      return { success: false, message: err.message || "Gagal mengubah PIN" };
    }
  };

  // Handler: Ubah Bahasa
  const handleChangeLanguage = async (language: LanguagePreference) => {
    setProfile((prev) => ({ ...prev, preferensiBahasa: language }));
    try {
      await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "change-language",
          userId: profile.userId,
          language,
        }),
      });
      showToast(language === "ID" ? "Bahasa diubah ke Bahasa Indonesia" : "Language set to English");
    } catch {}
  };

  // Handler: Hapus Akun Permanen (BR-03)
  const handleDeleteAccount = async (pin: string) => {
    try {
      const res = await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete-account",
          userId: profile.userId,
          pin,
        }),
      });
      const json = await res.json();
      if (json.success) {
        localStorage.removeItem("u_let_user");
        alert("Akun Anda telah berhasil dihapus secara permanen.");
        router.push("/");
        return { success: true };
      }
      return { success: false, message: json.error || "Gagal menghapus akun" };
    } catch {
      return { success: false, message: "Terjadi kesalahan jaringan." };
    }
  };

  // Handler: Keluar Sesi (BR-04)
  const handleConfirmLogout = async () => {
    try {
      await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "logout",
          userId: profile.userId,
        }),
      });
    } catch {}

    localStorage.removeItem("u_let_user");
    router.push("/");
  };

  // Handler: Kirim Keluhan Rating 1-2 Bintang
  const handleSubmitRatingComplaint = async (complaint: { kategori: string; catatan: string }) => {
    try {
      await fetch("/api/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "submit-rating",
          userId: profile.userId,
          rating: 2,
          ...complaint,
        }),
      });
      showToast("Laporan keluhan Anda telah diterima.");
    } catch {}
  };

  return (
    <div className="min-h-screen bg-[#edf3e9] font-sans text-[#022f3a]">
      {/* Toast Notifikasi */}
      {toastMessage && (
        <div className="fixed top-6 left-1/2 -translate-x-1/2 z-50 px-5 py-3 rounded-xl bg-[#073f43] text-white text-xs font-bold shadow-xl border border-white/20 animate-fadeIn">
          {toastMessage}
        </div>
      )}

      {/* Sidebar Stay / Non-Scroll (WF 6) */}
      <ProfileSidebar
        onOpenSettingsModal={() => setActiveModal("settings")}
        onOpenHelpModal={() => setActiveModal("help")}
      />

      {/* Main Area */}
      <div className="md:ml-[238px] min-h-screen flex flex-col">
        {/* Header Stay at Top / Non-Scroll (WF 6) */}
        <ProfileHeader
          profile={profile}
          onBack={handleHeaderBack}
          onOpenNotifications={() => setActiveModal("settings")}
        />

        {/* Scrollable Content Container (WF 6) */}
        <main className="flex-1 p-5 sm:p-8 max-w-4xl w-full mx-auto">
          {isLoading ? (
            <div className="py-20 flex items-center justify-center">
              <UletLoader size="lg" label="Memuat data profil & pengaturan akun..." />
            </div>
          ) : (
            <>
              {currentView === "main" && (
                <ProfileMainView
                  profile={profile}
                  onNavigate={(view) => setCurrentView(view)}
                  onOpenModal={(modal) => setActiveModal(modal)}
                  onTriggerEmailVerification={() => setCurrentView("edit-profile")}
                />
              )}

              {currentView === "edit-profile" && (
                <EditProfileSubpage
                  profile={profile}
                  onSave={handleSaveProfile}
                  onSendEmailOtp={handleSendEmailOtp}
                  onVerifyEmailOtp={handleVerifyEmailOtp}
                  onCancel={() => setCurrentView("main")}
                />
              )}

              {currentView === "manage-account" && (
                <ManageAccountSubpage
                  profile={profile}
                  onChangePin={handleChangePin}
                  onDeleteAccount={handleDeleteAccount}
                  onBack={() => setCurrentView("main")}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Modals & Overlays */}
      <ProfileModals
        activeModal={activeModal}
        currentLanguage={profile.preferensiBahasa}
        onClose={() => setActiveModal(null)}
        onChangeLanguage={handleChangeLanguage}
        onConfirmLogout={handleConfirmLogout}
        onSubmitRatingComplaint={handleSubmitRatingComplaint}
      />
    </div>
  );
};

export default ProfileContainer;
