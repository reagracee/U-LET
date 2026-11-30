"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Header from "./Header";
import HeroSection from "./HeroSection";
import ProfileSection from "./ProfileSection";
import ServicesSection from "./ServicesSection";
import Footer from "./Footer";
import ChatBot from "./ChatBot";
import AuthModal from "./AuthModal";

export default function LandingPage() {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"daftar" | "masuk">("daftar");
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [loggedInUser, setLoggedInUser] = useState<{ id: string; nama: string; email: string } | null>(null);

  // Inisialisasi status sesi dan cek apakah user sudah login
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedUser = localStorage.getItem("u_let_user");
      if (savedUser) {
        try {
          const parsed = JSON.parse(savedUser);
          if (parsed && (parsed.id || parsed.nama)) {
            setLoggedInUser(parsed);
          }
        } catch (e) {
          console.warn("Gagal parse u_let_user di landing page:", e);
        }
      }
    }

    async function initSession() {
      try {
        const storedSessionId = localStorage.getItem("u_let_session_id") || undefined;
        const res = await fetch("/api/session", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            sessionId: storedSessionId,
            sudah_lihat_landing: true,
            userAgent: typeof navigator !== "undefined" ? navigator.userAgent : undefined,
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data?.session?.id) {
            setSessionId(data.session.id);
            localStorage.setItem("u_let_session_id", data.session.id);
          }
        }
      } catch (err) {
        console.warn("Gagal mencatat sesi landing page:", err);
      }
    }

    initSession();
  }, []);

  // Handler aksi Dual CTA ("Daftar Akun Baru" & "Masuk")
  const handleActionClick = async (action: "daftar" | "masuk") => {
    // Update pilihan aksi pengguna pada tabel app_sessions
    try {
      fetch("/api/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sessionId: sessionId || localStorage.getItem("u_let_session_id") || undefined,
          pilihan_aksi: action,
          sudah_lihat_landing: true,
        }),
      }).catch(() => {});
    } catch (err) {
      console.warn("Gagal memperbarui pilihan aksi sesi:", err);
    }

    if (action === "masuk") {
      router.push("/login");
    } else {
      router.push("/registrasi");
    }
  };

  return (
    <div className="min-h-screen bg-white text-[#022f3a] font-['Roboto',sans-serif] selection:bg-[#7ed957]/30 selection:text-[#022f3a]">
      {/* Header stay at top */}
      <Header
        onActionClick={handleActionClick}
        isLoggedIn={Boolean(loggedInUser)}
        onGoToDashboard={() => router.push("/dashboard")}
      />

      {/* Main Content Sections */}
      <main>
        {/* Section 1: Beranda / Hero */}
        <HeroSection
          onActionClick={handleActionClick}
          isLoggedIn={Boolean(loggedInUser)}
          userName={loggedInUser?.nama}
          onGoToDashboard={() => router.push("/dashboard")}
        />

        {/* Section 2: Profil (Tentang U-LET, Kenapa U-LET, Creator U-LET) */}
        <ProfileSection />

        {/* Section 3: Layanan (Multi-Wallet, Subscription, Smart Budgeting) */}
        <ServicesSection
          onActionClick={handleActionClick}
          isLoggedIn={Boolean(loggedInUser)}
          onGoToDashboard={() => router.push("/dashboard")}
        />
      </main>

      {/* Section 4: Footer */}
      <Footer />

      {/* Persistent Customer Service Chat Bot (Bottom Right) */}
      <ChatBot />

      {/* Dual CTA Auth Modal (Zod + Bcrypt) */}
      <AuthModal
        isOpen={modalOpen}
        initialMode={authMode}
        onClose={() => setModalOpen(false)}
      />
    </div>
  );
}
